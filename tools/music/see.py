# see.py : a picture of every piece: how loud it is over time, and which notes are in it
import numpy as np,subprocess,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));MUSIC=os.path.join(HERE,'..','..','music')
from PIL import Image,ImageDraw
from scipy.signal import stft
K=sys.argv[1:] or 'title morning rain golden roots studio boss paper chase mirror bloom credits audition small dream book hum'.split();W,H=460,150;o=Image.new('RGB',(W*4,H*(-(-len(K)//4))),(12,12,16));d=ImageDraw.Draw(o)
for n,k in enumerate(K):
    a=[np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{MUSIC}/{k}{s}.mp3','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32) for s in('','2')];L=min(map(len,a));x=a[0][:L]+a[1][:L]
    f,t,Z=stft(x,16000,nperseg=4096,noverlap=2048);P=20*np.log10(np.abs(Z)+1e-7);m=np.arange(30,103);R=np.array([P[np.abs(f-440*2**((q-69)/12)).argmin()] for q in m])[::-1];R=np.clip((R+92)/48,0,1);im=Image.fromarray((R*255).astype(np.uint8)).resize((W-6,H-26),Image.BILINEAR);X,Y=(n%4)*W+3,(n//4)*H+18;o.paste(Image.merge('RGB',(im,im.point(lambda v:int(v*.8)),im.point(lambda v:int(40+v*.5)))),(X,Y))
    e=np.sqrt(np.convolve(x**2,np.ones(1600)/1600,'same'))[::800];db=20*np.log10(e+1e-6);d.text((X+2,Y-15),f"{k}  loudness {np.percentile(db,10):.0f}..{np.percentile(db,95):.0f} dB, peak {np.abs(x).max():.2f}, centre {((np.abs(Z).mean(1)*f).sum()/np.abs(Z).mean(1).sum()):.0f} Hz",fill=(230,230,230))
o.save(os.path.join(HERE,'..','..','images','music.jpg'),quality=88)
