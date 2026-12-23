# kit.py : one file with single notes of every instrument, for the effects in the game
import numpy as np,studio as S,json,subprocess
from scipy.signal import butter,sosfilt
WANT={'pno':('piano',[48,54,60,65,70,75,80,86],2.4,.6),'gtr':('harp',[52,59,66,73,80,86],2.0,.6),'mar':('marimba',[55,62,69,76,83],1.0,.6),'flu':('flute',[62,68,74,80,86],1.5,.6),'cla':('clarinet',[55,61,67,73,79],1.4,.6),
      'str':('violas',[50,56,62,68,74],2.2,.6),'trp':('mute',[58,65,72,78],.9,.6),'bas':('bass',[31,37,43,49],1.1,.6),'piz':('vpizz',[57,64,71,78],.7,.6)}
out=[];at=.1;K={};out.append(np.zeros(int(.1*S.SR)))
for k,(ins,ms,sec,v) in WANT.items():
    K[k]=[]
    for m in ms:
        y=S.note(ins,m,sec,v).mean(1);lp=S.KIT[ins][3];y=sosfilt(butter(2,min(lp*1.25,6000),'low',fs=S.SR,output='sos'),y);n=int(sec*S.SR);y=np.pad(y,(0,max(0,n-len(y))))[:n];f=int(.12*S.SR);y[-f:]*=np.linspace(1,0,f)
        y=y/np.abs(y).max()*.8;out+=[y,np.zeros(int(.06*S.SR))];K[k].append([m,round(at,3),sec]);at+=len(y)/S.SR+int(.06*S.SR)/S.SR
x=np.concatenate(out).astype(np.float32)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(S.SR),'-ac','1','-i','-','-c:a','libmp3lame','-ar','32000','-b:a','56k',S.os.path.join(S.OUT,'kit.mp3')],input=x.tobytes(),check=True)
# where does the first note really start after encoding?
z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',S.os.path.join(S.OUT,'kit.mp3'),'-f','f32le','-ar','32000','-ac','1','-'],capture_output=True).stdout,np.float32);print('seconds',round(len(x)/S.SR,1),'decoded',round(len(z)/32000,2),'first sound at',round(float(np.argmax(np.abs(z)>.02))/32000,4),'planned',K['pno'][0][1])
# and tell the game where every note is
p=S.os.path.join(S.HERE,'..','..','js','audio.js');a=open(p).read();i=a.index('const KIT={');j=a.index('},AS={',i);open(p,'w').write(a[:i]+'const KIT='+json.dumps(K,separators=(',',':'))+a[j+1:])
