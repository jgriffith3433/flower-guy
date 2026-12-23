# inst.py : turns free recordings into instruments. Every note is trimmed, measured and tuned.
# The recordings are by Versilian Studios, and in the public domain (CC0). They're too big to keep here:
#   git clone https://github.com/sgossner/VSCO-2-CE samples/VSCO-2-CE
#   git clone https://github.com/sgossner/VCSL samples/VCSL
#   python3 tools/music/inst.py      once, needs numpy, scipy and ffmpeg
import numpy as np,glob,re,os,subprocess,pickle,sys
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__));SR=44100;S=os.environ.get('SAMPLES','samples')+'/';V=S+'VSCO-2-CE/';C=S+'VCSL/'
PC={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def load(p,mono=False):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def onset(x):
    m=np.abs(x).max(1);k=64;e=np.sqrt(np.convolve(m**2,np.ones(k)/k,'same'));pk=e[:SR*2].max() if len(e) else 0
    i=int(np.argmax(e>pk*.03));return max(0,i-int(.004*SR))
def f0(x,pc,lo,hi):
    m=x.mean(1);a=int(.12*SR);n=min(len(m)-a,int(1.1*SR));y=m[a:a+n] if n>SR*.12 else m
    y=y-y.mean();N=1<<int(np.ceil(np.log2(len(y)*2)));F=np.fft.rfft(y*np.hanning(len(y)),N);ac=np.fft.irfft(np.abs(F)**2);w=np.hanning(len(y));wa=np.fft.irfft(np.abs(np.fft.rfft(w,N))**2);ac=ac/np.maximum(wa,wa[0]*1e-3);ac/=ac[0]
    best=None;c=[]
    for o in range(0,10):
        m0=12*o+pc
        if not lo<=m0<=hi:continue
        L=SR/(440*2**((m0-69)/12));a_,b_=int(L*.965),int(np.ceil(L*1.035))+1
        if b_>len(ac)//2 or a_<2:continue
        k=a_+int(np.argmax(ac[a_:b_]));v=ac[k]
        if 0<k<len(ac)-1:
            d=ac[k-1]-2*ac[k]+ac[k+1];k2=k+(.5*(ac[k-1]-ac[k+1])/d if d else 0)
        c.append((m0,v,SR/k2))
    if not c:return None
    top=max(v for _,v,_ in c);good=[q for q in c if q[1]>top-.07];m0,v,f=max(good,key=lambda q:q[0]);return m0,v,69+12*np.log2(f/440)
PLUCK={'piano','harp','bass','vpizz','cpizz','bassoon','marimba','vibes'}
def build(name,files,lo,hi,sec=9):
    shift=1 if name in('piano','harp') else 2
    out=[]
    def one(p):
        g=re.search(r'_([A-G]#?)(-?\d)[_.]',os.path.basename(p));pc=PC[g[1]];x=load(p);x=x[onset(x):];r=f0(x,pc,lo,hi)
        if shift is not None:m=PC[g[1]]+12*(int(g[2])+shift);real=r[2] if r and abs(r[0]-m)<.5 else m
        else:
            if not r:return None
            m,_,real=r
        x=x[:int(sec*SR)];n=len(x);f=min(n,int(.25*SR));x[-f:]*=np.linspace(1,0,f)[:,None]
        a,b=(0,min(n,int(.3*SR))) if name in PLUCK else (int(.25*SR),min(n,int(1.6*SR)));rms=np.sqrt((x[a:b]**2).mean());
        if abs(real-m)>.34 and len(files)>12 and name in PLUCK:return None
        return(m,float(real-m) if abs(real-m)<.5 else 0.,x/ max(rms,1e-5)*.1,os.path.basename(p),g[2])
    with ThreadPoolExecutor(4) as ex:out=[o for o in ex.map(one,files) if o]
    out.sort(key=lambda o:(o[0],o[3]));return out
def G(root,pat):return sorted(glob.glob(root+pat))
def main():
    I={}
    I['piano']=build('piano',G(C,'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*_vl2_*'),24,108,11)
    I['harp']=build('harp',G(C,'Chordophones/Composite Chordophones/Concert Harp/*'),24,103,7)
    I['violins']=build('violins',G(V,'Strings/Violin Section/susVib/*'),55,100,9)
    I['violas']=build('violas',G(V,'Strings/Viola Section/susvib/*'),48,91,9)
    I['cellos']=build('cellos',G(V,'Strings/Cello Section/susvib/*'),36,79,9)
    I['bass']=build('bass',G(V,'Strings/Solo Contrabass/Pizz/*'),26,62,3.5)
    I['vpizz']=build('vpizz',G(V,'Strings/Violin Section/Pizz/*'),55,100,1.6)
    I['cpizz']=build('cpizz',G(V,'Strings/Cello Section/pizzT/*'),36,79,2)
    I['flute']=build('flute',G(V,'Woodwinds/Flute/susvib/*'),59,97,7)
    I['clarinet']=build('clarinet',G(V,'Woodwinds/Clarinet/susLong/*_v1_*'),50,92,9)
    I['horn']=build('horn',G(V,'Brass/F Horn/sus/*_v1_*'),32,78,8)
    I['mute']=build('mute',G(V,'Brass/Trumpet/harmonM-sus/*'),52,84,6)
    I['bassoon']=build('bassoon',G(V,'Woodwinds/Bassoon/stac/*'),34,76,1.6)
    I['ctrem']=build('ctrem',G(V,'Strings/Cello Section/trem/*'),36,79,7);I['vtrem']=build('vtrem',G(V,'Strings/Viola Section/trem/*'),48,91,7)
    I['marimba']=build('marimba',G(C,'Idiophones/Struck Idiophones/Marimba/*_soft_*'),36,100,2.2)
    I['vibes']=build('vibes',G(C,'Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*'),48,96,6)
    I['recorder']=build('recorder',G(C,'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*'),55,96,6)
    for k in I:print(k.ljust(9),len(I[k]),'notes:',' '.join(f"{o[0]}{'(%+d)'%round(o[1]*100) if abs(o[1])>.06 else ''}<{re.search(r'_([A-G]#?-?[0-9])',o[3])[1]}" for o in I[k])[:420])
    P={k:[load(p) for p in G(C,q)] for k,q in {'shaker':'Idiophones/Struck Idiophones/Shaker, Small/*','frame':'Membranophones/Struck Membranophones/Frame Drum/*'}.items()};P={k:[x[onset(x):][:SR*2] for x in v] for k,v in P.items()};print({k:(len(v),[round(float(np.abs(x).max()),2) for x in v][:18]) for k,v in P.items()});print([os.path.basename(p) for p in G(C,'Membranophones/Struck Membranophones/Frame Drum/*')]);print([os.path.basename(p) for p in G(C,'Idiophones/Struck Idiophones/Shaker, Small/*')])
    pickle.dump({'I':{k:[(m,d,x.astype(np.float32),n) for m,d,x,n,_ in v] for k,v in I.items()},'P':P},open(os.path.join(HERE,'inst.pkl'),'wb'),4)
if __name__=='__main__':main()
