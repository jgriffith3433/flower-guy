# studio.py : plays a score on the recorded instruments, in a hall, and cuts a loop out of it that has no seam
import numpy as np,pickle,subprocess,os
from scipy.signal import fftconvolve,lfilter,butter,sosfilt
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'..','..','music');SR=44100;_B=pickle.load(open(os.path.join(HERE,'inst.pkl'),'rb'));I=_B['I'];PERC=_B['P'];rng=np.random.default_rng(7)
#            gain pan  hall lowpass attack release  sus?
KIT={'piano':(1.0,-.05,.30,3400,.002,.55,0),'harp':(.85,.22,.42,5200,.001,1.1,0),'violins':(.62,-.30,.55,5200,.16,.75,1),'violas':(.66,.18,.50,3800,.16,.75,1),'cellos':(.72,.28,.45,3000,.12,.7,1),
     'bass':(1.05,.06,.16,1500,.001,.30,0),'vpizz':(.62,-.28,.38,4200,.001,.5,0),'cpizz':(.80,.22,.30,2600,.001,.5,0),'flute':(.60,.12,.52,5200,.05,.28,1),'clarinet':(.62,-.12,.42,3600,.045,.22,1),
     'horn':(.62,-.22,.58,2400,.07,.40,1),'mute':(.50,.16,.42,3600,.03,.20,1),'bassoon':(.70,-.16,.28,2400,.002,.25,0),'ctrem':(.60,.25,.45,2600,.12,.5,1),'vtrem':(.55,-.2,.5,3200,.12,.5,1),
     'marimba':(.75,.20,.34,2600,.001,.5,0),'vibes':(.55,-.15,.55,2600,.002,1.2,0),'recorder':(.52,-.10,.46,4600,.04,.20,1)}
def _ir(sec=2.5,seed=3):
    r=np.random.default_rng(seed);n=int(sec*SR);o=np.zeros((n,2))
    for c in range(2):
        w=r.standard_normal(n);t=np.arange(n)/SR;lo=sosfilt(butter(2,[180,2600],'band',fs=SR,output='sos'),w)*np.exp(-t*2.9);hi=sosfilt(butter(2,[2600,6500],'band',fs=SR,output='sos'),w)*np.exp(-t*6.5)*.6
        x=(lo+hi)*np.minimum(1,t/.035);x=np.roll(x,int(.016*SR));x[:int(.016*SR)]=0
        for d,g in((.011,.5),(.019,.42),(.027,.36),(.036,.3),(.047,.22)):x[int((d+.0017*c*(1+d*20))*SR)]+=g*(1 if r.random()<.5 else -1)*3
        o[:,c]=x/np.sqrt((x**2).sum())
    return o
IR=_ir()
_rr={}
def note(inst,m,dur,vel,leg=0):
    """one note: the nearest recording, moved to the right pitch"""
    L=I[inst];d=min(abs(q[0]-m) for q in L);c=[q for q in L if abs(q[0]-m)==d];k=_rr.get((inst,m),0);_rr[(inst,m)]=k+1;base,det,x,_=c[k%len(c)]
    g,pan,_,_,at,rel,sus=KIT[inst];ratio=2**((m-base-det)/12);n=min(int((dur+rel*(2.2 if sus else 1.6))*SR),int(len(x)/ratio)-2)
    if n<200:return np.zeros((1,2))
    st=int(.07*SR) if leg and sus else 0;pos=np.arange(n)*ratio+st;pos=pos[pos<len(x)-2];n=len(pos);i=pos.astype(np.int64);f=(pos-i)[:,None].astype(np.float32);y=x[i]*(1-f)+x[i+1]*f
    e=np.ones(n);a=max(8,int((at*(.7 if leg else 1))*SR));a=min(a,n);e[:a]=np.sin(np.linspace(0,np.pi/2,a))**1.5
    h=min(n,int(dur*SR))
    if sus and h>int(.8*SR):u=np.linspace(0,1,h);e[:h]*=.80+.20*np.sin(np.pi*np.minimum(1,u*1.15)**.8)
    if h<n:e[h:]*=np.exp(-np.arange(n-h)/(rel*SR*(.42 if sus else .5)))
    k=min(n,900);e[-k:]*=np.linspace(1,0,k);return y*(e*g*vel**1.35)[:,None]
def play(events,beats,bpm,swing=0,jit=.007,gains=None,hall=1.,swell=None,rub=0):
    """events: (instrument, beat, beats long, midi, how hard, legato). The loop goes round twice and the second time is kept"""
    spb=60/bpm;L=int(round(beats*spb*SR));N=2*L+int(4*SR);dry={}
    ev=[]
    for e in events:
        ins,b,d,m,v,*r=e;have=min((len(q[2])/SR/2**((m-q[0])/12) for q in I[ins] if abs(q[0]-m)==min(abs(w[0]-m) for w in I[ins])),default=9)-.35
        if KIT[ins][6] and d*spb>have>1:                                   # longer than the bow: change direction, and hide it
            t=0;k=0
            while d*spb-t>.05:
                n=min(have,d*spb-t+(.45 if d*spb-t>have else 0));ev.append((ins,b+t/spb,n/spb,m,v,1 if k else (r[0] if r else 0)));k+=1;t+=have-.45
                if n<have:break
        else:ev.append(e)
    for ins,b,d,m,v,*r in ev:
        bb=b
        if swing:
            f=b%1
            if abs(f-.5)<.02:bb=b-f+swing
        t0=bb*spb+rng.normal(0,jit)+rub*np.sin(2*np.pi*bb/16)*(1 if beats%16==0 else 0)+(rub*np.sin(2*np.pi*bb/24) if beats%16 and beats%24==0 else 0);y=note(ins,m,d*spb,v,r[0] if r else 0)
        B=dry.setdefault(ins,np.zeros((N,2)))
        for k in(0,1):
            a=int(t0*SR)+k*L;s=0
            if a<0:
                if k==0:continue
                s=-a;a=0
            e=min(N,a+len(y)-s)
            if e>a:B[a:e]+=y[s:s+e-a]
    mix=np.zeros((N,2));wet=np.zeros((N,2))
    for ins,B in dry.items():
        g,pan,send,lp,*_=KIT[ins];B=sosfilt(butter(2,lp,'low',fs=SR,output='sos'),B,axis=0);B=sosfilt(butter(1,45 if ins in('bass','cpizz','cellos','piano','bassoon') else 110,'high',fs=SR,output='sos'),B,axis=0)
        k=(gains or {}).get(ins,1);l,rr=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;B=B*k*np.array([l,rr]);mix+=B;wet+=B*send
    for c in range(2):mix[:,c]+=fftconvolve(wet[:,c],IR[:,c])[:N]*hall
    o=mix[L:2*L]
    if swell is not None:o=o*np.interp(np.arange(L),np.linspace(0,L,len(swell)),swell)[:,None]
    return o
def lufs(x):
    y=x
    for b,a in(([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]),([1.,-2.,1.],[1,-1.99004745483398,.99007225036621])):y=lfilter(b,a,y,axis=0)
    n=int(.4*SR);h=n//4;p=np.array([(y[i:i+n]**2).mean(0).sum() for i in range(0,len(y)-n,h)]);p=p[p>1e-7]
    if not len(p):return -99.
    g=p[10*np.log10(p)-.691>-70];r=10*np.log10(g.mean())-.691-10;g=g[10*np.log10(g)-.691>r];return float(10*np.log10(g.mean())-.691)
def soften(x,shelf=-3):
    """a little less glare, and nothing sticking out"""
    s=sosfilt(butter(1,4200,'high',fs=SR,output='sos'),x,axis=0);x=x+s*(10**(shelf/20)-1);e=np.sqrt(np.convolve((x**2).mean(1),np.ones(2205)/2205,'same'));t=np.percentile(e,88);g=np.where(e>t,(np.maximum(e,1e-9)/t)**-.45,1);g=np.convolve(g,np.ones(2205)/2205,'same');return x*g[:,None]
def save(name,x,kbps=64,target=None):
    if target is not None:x=x*10**((target-lufs(x))/20)
    pk=np.abs(x).max()
    if pk>.89:x=x*.89/pk
    P=int(.25*SR);y=np.vstack([x[-P:],x,x[:P]]).astype(np.float32);os.makedirs(OUT,exist_ok=True);f=os.path.join(OUT,name+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-ar','32000','-b:a',f'{kbps}k','-joint_stereo','1',f],input=y.tobytes(),check=True);return os.path.getsize(f)
