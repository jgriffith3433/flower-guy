# scores.py : the music of Flower Guy. One tune runs through all of it.
#   python3 tools/music/scores.py            play everything into music/ and write js/tracks.js
#   python3 tools/music/scores.py morning    only this one
import re,sys,itertools,json,numpy as np,studio as S
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};SH={'':0,'#':1,'b':-1}
KIND={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'m7':[0,3,7,10],'6':[0,4,7,9],'m6':[0,3,7,9],'add9':[0,2,4,7],'madd9':[0,2,3,7],'m9':[0,2,3,7,10],'maj9':[0,2,4,7,11],'9':[0,2,4,7,10],'sus4':[0,5,7],'sus2':[0,2,7],'7sus4':[0,5,7,10],'m7b5':[0,3,6,10],'dim7':[0,3,6,9],'maj7#11':[0,4,6,7,11]}
def prog(s,beats=4):
    o=[];b=0
    for w in s.split():
        if w=='|':continue
        a,*d=w.split(':');m=re.match(r'^([A-G])([#b]?)([^/]*)(?:/([A-G])([#b]?))?$',a);r=PC[m[1]]+SH[m[2]];k=KIND[m[3]];d=float(d[0]) if d else beats
        o.append(dict(b=b,d=d,r=r%12,k=k,pc=[(r+i)%12 for i in k],low=(PC[m[4]]+SH[m[5]])%12 if m[4] else r%12));b+=d
    return o
def size(p):return p[-1]['b']+p[-1]['d']
def nt(s):m=re.match(r'^([A-G])([#b]?)(-?\d)$',s);return 12*(int(m[3])+1)+PC[m[1]]+SH[m[2]]
def M(s,ins,v=.6,tr=0,at=0,phrase=16,leg=.98):
    """a tune, as  pitch:beats .  The length carries on until it changes, _ is a rest"""
    b=0;d=1.;ev=[]
    for w in s.split():
        if w=='|':continue
        n,*x=w.split(':');d=float(x[0]) if x else d
        if n!='_':
            m=nt(n)+tr;u=(b%phrase)/phrase;ev.append([ins,at+b,d*leg,m,v*(.84+.16*np.sin(np.pi*min(1,u*1.1)))*(1.04 if b%4<.01 else 1),1])
        b+=d
    for i,e in enumerate(ev):
        e[4]*=1+.012*(e[3]-np.mean([q[3] for q in ev]));e[4]=min(1,e[4])
        if i==0 or ev[i][1]-(ev[i-1][1]+ev[i-1][2])>.2:e[5]=0
    return [tuple(e) for e in ev]
def voicings(p,lo,hi,n):
    prev=None;out=[]
    for c in p:
        pcs=c['pc'];cand=[m for m in range(lo,hi+1) if m%12 in pcs];best=None;bs=1e9
        for a in itertools.combinations(cand,n):
            gaps=[y-x for x,y in zip(a,a[1:])]
            if min(gaps)<2:continue
            miss=len(set(pcs[:n+1])-{m%12 for m in a});s=miss*5+sum(4 for g in gaps if g<3)+sum(g-9 for g in gaps if g>9)*1.5
            if len(pcs)>3 and (c['r']+c['k'][2 if len(c['k'])==4 else 3])%12 in [m%12 for m in a] and miss:s+=2       # drop the fifth first
            s+=sum(abs(x-y) for x,y in zip(a,prev)) if prev else sum(abs(m-(lo+hi)/2)*.4 for m in a)
            if s<bs:bs=s;best=a
        prev=best;out.append(best)
    return out
def pad(p,v=.35,lo=52,hi=74,n=4,ins=('cellos','violas','violins'),split=(57,67),over=.12):
    """held chords. A note that stays in the chord stays where it is"""
    vs=voicings(p,lo,hi,n);ev=[]
    for i in range(n):
        j=0
        while j<len(p):
            k=j
            while k+1<len(p) and vs[k+1][i]==vs[j][i] and p[k+1]['b']+p[k+1]['d']-p[j]['b']<=8:k+=1
            m=vs[j][i];b=p[j]['b'];d=p[k]['b']+p[k]['d']-b;name=ins[0] if m<split[0] else ins[1] if m<split[1] else ins[2];ev.append((name,b-.04,d+over,m,v*(1.05 if i in(0,n-1) else .88)));j=k+1
    return ev
def stack(c,lo,k):
    """an open chord from the bass up: root, fifth, tenth, and then the rest"""
    r=lo+((c['low']-lo)%12);pcs=c['pc'];o=[r];m=r+5
    while len(o)<k:
        if m%12 in pcs and m-o[-1]>=(5 if len(o)<3 else 3):o.append(m)
        m+=1
    return o
def arp(p,ins,pat,v=.4,lo=45,step=.5,ring=2.2,every=4):
    """pat: which note of the open chord at every step, None is a rest"""
    ev=[];k=max(x for x in pat if x is not None)+1
    for c in p:
        st=stack(c,lo,k);i=0
        while i*step<c['d']-1e-6:
            x=pat[int((c['b']%every)/step+i)%len(pat)] if every else pat[i%len(pat)]
            if x is not None:ev.append((ins,c['b']+i*step,min(ring,c['d']-i*step+.7),st[x],v*(1.12 if i==0 else .9 if i%2 else 1)))
            i+=1
    return ev
def bass(p,pat,ins='bass',v=.6,lo=28):
    """pat: (beat, 0 root 1 fifth 2 octave 3 third, how long, how hard)"""
    ev=[]
    for c in p:
        r=lo+((c['low']-lo)%12);f=6 if 6 in c['k'] and 7 not in c['k'] else 7;t=[0,f if c['low']==c['r'] else 12,12,3 if 3 in c['k'] else 4]
        for b,k,d,g in pat:
            if b<c['d']-1e-6:ev.append((ins,c['b']+b,min(d,c['d']-b),r+t[k],v*g))
    return ev
def comp(p,beats,ins='piano',v=.35,lo=55,hi=74,n=3,d=.5,roll=.012):
    vs=voicings(p,lo,hi,n);return[(ins,c['b']+b+i*roll,d,m,v*(.94+.06*i)) for c,a in zip(p,vs) for b in beats if b<c['d']-1e-6 for i,m in enumerate(a)]
def under(mel,p,ins,v=.4,lo=3,hi=9):
    """a second voice below a tune: the nearest chord note that sits well"""
    o=[]
    for e in mel:
        c=[q for q in p if q['b']<=e[1]+1e-6][-1];m=next((e[3]-g for g in range(lo,hi+1) if (e[3]-g)%12 in c['pc']),e[3]-12);o.append((ins,e[1],e[2],m,v,e[5] if len(e)>5 else 0))
    return o
def clean(bed,tunes,p):
    """the harmony gets out of the way of the tune: nothing sits a semitone from a note that somebody is singing"""
    loud=[(e[1],e[1]+e[2],e[3]) for e in tunes];out=[]
    bad=lambda m,a,b:any(abs(m-q) in(1,11,13) and min(b,y)-max(a,x)>.22 for x,y,q in loud)
    for e in bed:
        a,b,m=e[1],e[1]+e[2],e[3]
        if m<50 or not bad(m,a,b):out.append(e);continue
        c=[q for q in p if q['b']<=a+.1][-1];same=[q[3] for q in bed if q is not e and min(b,q[1]+q[2])-max(a,q[1])>.3]
        opt=[m+d for d in(-2,2,-1,1,-3,3,-4,4,-5,5) if (m+d)%12 in [(c['r']+i)%12 for i in(0,2,4 if 4 in c['k'] or 3 not in c['k'] else 3,7,9 if 4 in c['k'] else 7)] and not bad(m+d,a,b) and not any(abs(m+d-q)<=1 for q in same)]
        if opt:out.append((e[0],e[1],e[2],opt[0],*e[4:]))
    return out
def shift(ev,b):return[(e[0],e[1]+b,*e[2:]) for e in ev]
THEME='G4:1 A4:.5 C5 E5:2 | D5:1 C5:.5 A4 G4:2 | F4:1 A4:.5 C5 D5:2 | B4:1 D5:.5 B4 G4:2 | G4:1 A4:.5 C5 E5:2 | D5:1 E5:.5 D5 C5:2 | A4:1 C5 B4 G4 | C5:3 _:1'
BRIDGE='A4:1 C5:.5 A4 C5:2 | G4:1 C5:.5 D5 E5:2 | D5:1 F5:.5 E5 D5:1 A4 | B4:1 D5 G4:2 | A4:1 C5:.5 A4 F5:2 | E5:1 D5:.5 C5 G4:2 | A4:1 D5 F#5 D5 | G5:1 F5:.5 E5 D5:2'
CA='Cadd9 Am7 Fmaj7 G C/E Am7 Dm7:2 G7:2 C';CB='Fmaj7 C/E Dm7 G Fmaj7 C/E D7 G7'
def tr(s,n):
    """the same chords in another key"""
    N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];f=lambda m:N[(PC[m[1]]+SH[m[2]]+n)%12]
    return ' '.join(re.sub(r'([A-G])([#b]?)',f,w,count=1) if '/' not in w else re.sub(r'([A-G])([#b]?)',f,w) for w in s.split())
T={}
LEAD={'recorder','flute','clarinet','mute','bassoon'}
def piece(name,bpm,chords,bed,tune,beats=4,**o):
    p=prog(chords,beats) if isinstance(chords,str) else chords;lead=[e for e in bed+tune if len(e)>5 and e[2]>.3 and e[4]>.24]
    tidy=lambda l:[e for e in l if e in lead]+clean([e for e in l if e not in lead],lead,p);T[name]=dict(bpm=bpm,p=p,bed=tidy(bed),tune=tidy(tune),**o)
#                                                            ---- the pieces ----
def title():
    c=CA+' '+CA;p=prog(c);h=[q for q in p if q['b']>=32]
    piece('title',72,c,arp(p,'piano',[0,1,2,3,None,2,1,None],.34,43,.5,2.6)+pad(p,.20,52,72,3),
      M(THEME,'piano',.50,12)+M(THEME,'flute',.40,0,32)+under(M(THEME,'piano',.3,12,32),p,'piano',.24),rub=.05)
def morning():
    c=tr(CA+' '+CB+' '+CA,2);p=prog(c)
    piece('morning',92,c,arp(p,'harp',[0,None,1,2,None,3,2,None],.42,45,.5,2.4)+bass(p,[(0,0,1.6,1),(2,1,1.4,.72)],v=.46)+pad(p,.17,54,73,3),
      M(THEME,'recorder',.50,2)+M(BRIDGE,'clarinet',.46,2,32)+comp([q for q in p if 32<=q['b']<64],[1,3],'vpizz',.24,62,79,3,.3)+M(THEME,'flute',.46,2,64)+under(M(THEME,'flute',.4,2,64),p,'clarinet',.28))
def rain():
    c='Am Em/G Fmaj7 C/E Dm7 Am/C Bm7b5 E7 Am Em/G Fmaj7 C/E Dm7 G7 Cmaj7 Cmaj7 Fmaj7 G/F Em7 Am7 Dm7 G7 C C/B Am Am/G Fmaj7 Fmaj7 Dm7 E7 Am Am';p=prog(c,3)
    a='E5:2 C5:1 | B4:2 G4:1 | A4:1 C5 E5 | G5:3 | F5:2 D5:1 | E5:2 C5:1 | B4:1 D5 F5 | E5:2 _:1 | E5:2 C5:1 | B4:2 G4:1 | A4:1 C5 E5 | G5:3 | A5:2 F5:1 | D5:2 B4:1 | C5:3 | _:3'
    b='A4:3 | B4:2 D5:1 | G4:3 | C5:2 E5:1 | D5:2 F5:1 | B4:2 D5:1 | C5:3 | _:3'
    d='E4:2 A4:1 | C5:2 B4:1 | A4:3 | F4:1 A4 C5 | D5:2 C5:1 | B4:2 G#4:1 | A4:3 | _:3'
    piece('rain',100,p,bass(p,[(0,0,1.4,1)],'cpizz',.50,40)+comp(p,[1,2],'piano',.24,57,74,3,.55)+pad(p,.13,52,70,3),
      M(a,'clarinet',.48,0,0,12)+M(b,'flute',.44,12,48,12)+M(d,'clarinet',.46,0,72,12)+[('harp',x,3,m,.24) for x,m in((11,88),(23,83),(35,84),(47,79),(59,86),(71,84),(83,81),(95,76))],beats=3)
def golden():
    c='Fadd9 F/A Bbmaj7 C7sus4:2 C:2 Dm7 Am7 Bbmaj7 Csus4:2 C:2 Bbmaj7 C/Bb Am7 Dm7 Gm7 C7sus4 Fadd9 F';p=prog(c)
    a='C4:1.5 F4:.5 A4:2 | G4:1.5 F4:.5 C5:2 | D5:1.5 C5:.5 A4:2 | G4:2 E4 | F4:1.5 A4:.5 C5:2 | E5:1.5 D5:.5 C5:2 | Bb4:1 D5 F5:2 | F5:2 E5'
    b='D5:3 C5:1 | E5:3 D5:1 | C5:2 G4 | A4:3 F4:1 | Bb4:1.5 A4:.5 G4:2 | F4:1.5 G4:.5 Bb4:2 | A4:4 | _:4'
    piece('golden',66,p,pad(p,.33,50,72,4)+arp(p,'harp',[0,1,2,3,4,None,None,None],.30,41,.5,3)+bass(p,[(0,0,3.6,1)],v=.34,lo=29),
      M(a,'cellos',.50,0,0,16)+M(b,'violins',.40,0,32,16)+under(M(b,'violins',.3,0,32,16),p,'violas',.26)+M('_:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 F4:3 E4:1 G4:3 F4:1 E4:4 D4:4','horn',.30))
def roots():
    c='Dm9 Dm9 Bbmaj7 Bbmaj7 Gm9 Gm9 Dm/A A7sus4 Dm9 F/C Bbmaj7 A7sus4';p=prog(c)
    a='_:2 A4:2 | D5:3 C5:1 | A4:4 | _:4 | Bb4:1.5 C5:.5 D5:2 | A4:3 _:1 | F5:2 E5:1 D5 | E5:3 _:1 | D5:1.5 E5:.5 F5:2 | C5:3 A4:1 | D5:2 Bb4 | A4:3 _:1'
    piece('roots',60,p,pad(p,.30,45,65,3)+bass(p,[(0,0,2.6,1),(2.5,1,1.2,.5)],v=.50,lo=33)+arp(p,'marimba',[None,2,None,3,None,None,2,None],.30,50,.5,1.2),
      M(a,'flute',.40,0,0,16)+arp(p,'harp',[None,None,None,None,None,None,4,3],.22,50,.5,3))
def studio():
    A='Bbmaj7 G7 Cm7 F7 Dm7 G7 Cm7:2 F7:2 Bb6';B='Ebmaj7 Edim7 Bb/F G7 C9 C9 Cm7 F7sus4';c=A+' '+B+' '+A;p=prog(c)
    a='Bb4:.5 C5 D5:1.5 _:1.5 | B4:.5 D5 F5:2 _:1 | Eb5:.5 D5 C5:1 G4:1.5 _:.5 | A4:.5 C5 Eb5:2 _:1 | D5:.5 C5 A4:1 F4:1.5 _:.5 | G4:.5 B4 D5:2 _:1 | C5:1 Eb5 D5 C5:.5 A4 | Bb4:3 _:1'
    b='G5:2 F5:1.5 _:.5 | E5:2 C#5:1.5 _:.5 | D5:2 Bb4:1.5 _:.5 | B4:3 _:1 | C5:.5 E5 G5:2 _:1 | F5:.5 E5 D5:2 _:1 | Eb5:1.5 D5:.5 C5:1.5 _:.5 | A4:3 _:1'
    walk=[]
    for i,q in enumerate(p):
        r=34+((q['low']-34)%12);nx=34+((p[(i+1)%len(p)]['low']-34)%12);t=[0,3 if 3 in q['k'] else 4,6 if 6 in q['k'] and 7 not in q['k'] else 7]
        for bt,m,g in([(0,r,1),(2,r+t[2],.8)]+([(3,nx+(1 if nx<=r else -1),.62)] if q['d']>=4 else [])):
            if bt<q['d']:walk.append(('bass',q['b']+bt,.95,m,.52*g))
    piece('studio',100,p,walk+comp(p,[0,1.5],'piano',.27,56,72,3,.45),
      M(a,'mute',.44,0,0,8)+M(b,'clarinet',.42,0,32,8)+M(a,'mute',.42,0,64,8),swing=.64)
def boss():
    c='Gm Gm Cm D7 Gm Eb D7 Gm Cm Gm A7 D7 Gm Cm D7 Gm';p=prog(c)
    a='D5:1 C#5:.5 D5 Bb4:1 G4 | Bb4:1 A4:.5 Bb4 D5:2 | Eb5:1 D5:.5 Eb5 C5:1 G4 | A4:1 C5:.5 Bb4 A4:2 | D5:1 C#5:.5 D5 Bb4:1 G4 | Bb4:1 D5:.5 Eb5 G5:2 | F#5:1 E5:.5 D5 C5:1 A4 | G4:3 _:1'
    b='G4:1 F#4:.5 G4 Eb4:1 C4 | D4:1 G4:.5 A4 Bb4:2 | C#5:1 B4:.5 A4 G4:1 E4 | F#4:3 _:1 | D5:1 C#5:.5 D5 Bb4:1 G4 | Eb5:1 D5:.5 C5 G4:2 | F#4:1 A4 C5 D5 | G4:3 _:1'
    piece('boss',108,p,bass(p,[(0,0,.8,1),(1.5,1,.4,.7),(2,2,.8,.85),(3,1,.8,.7)],'cpizz',.50,38)+comp(p,[1,3],'vpizz',.30,58,75,3,.3)+pad(p,.15,50,66,3),
      M(a,'clarinet',.46,0,0,16)+M(b,'violas',.40,0,32,16)+bass(p,[(0,0,.5,1),(2,1,.5,.7)],'bassoon',.34,38))
def paper():
    c='Dadd9 D/F# Bm7 Bm7/A Gmaj7 Gmaj7 A7sus4 D Dadd9 D/F# Bm7 Bm7/A Em9 Gmaj7 A7 D Bm7 Bm7/A F#m7 F#m7 Gmaj7 Gmaj7 A7sus4 A7';p=prog(c,3)
    a='A4:2 B4:1 | D5:1 F#5:2 | E5:2 D5:1 | B4:1 A4:2 | G4:2 B4:1 | D5:1 E5:2 | D5:2 E5:1 | F#5:1 D5:2 | A4:2 B4:1 | D5:1 F#5:2 | A5:2 F#5:1 | E5:1 D5:2 | B4:2 D5:1 | E5:1 F#5:2 | E5:2 C#5:1 | D5:3'
    b='F#5:3 | E5:1 D5:2 | E5:3 | C#5:1 A4:2 | B4:2 D5:1 | G5:3 | E5:3 | C#5:3'
    piece('paper',70,p,bass(p,[(0,0,2.8,1)],'piano',.36,38)+comp(p,[1],'piano',.22,55,71,3,1.9,.02),M(a+' | '+b,'piano',.46,0,0,24)+[(i,b_,d,m,v*.8,g) for i,b_,d,m,v,g in M(b,'violins',.26,0,48,24)],beats=3,rub=.06)
def chase():
    c='Em Em C D Em Em Am B7 C G/B Am Em Am Em/G F#m7b5 B7';p=prog(c);ev=[]
    for q in p:
        r=40+((q['low']-40)%12);f=6 if 6 in q['k'] and 7 not in q['k'] else 7
        ev+=[('piano',q['b']+i*.5,.5,r+[0,f,12,f][i%4],.34*(1.15 if i%4==0 else .9)) for i in range(int(q['d']*2))]
    piece('chase',126,p,ev+bass(p,[(0,0,.9,1),(2,0,.9,.8)],v=.5)+pad(p,.24,48,66,3,('ctrem','vtrem','vtrem')),
      M('E5:3 D5:1 | B4:4 | C5:3 B4:1 | A4:4 | G4:2 B4 | E5:3 F#5:1 | G5:2 E5 | D#5:4 | E5:3 G5:1 | D5:4 | C5:3 E5:1 | B4:4 | A4:2 C5 | B4:2 E5 | A4:2 C5 | B4:4','violas',.42,0,0,16)+comp(p,[0,1.5,3],'vpizz',.22,64,79,3,.25))
def mirror():
    # the same tune, but backwards
    c='Dbadd9 Ab:2 Gbmaj7:2 Bbm7 Db/F Ab Gbmaj7 Bbm7 Dbadd9';c=c+' '+'Dbadd9/F Ab:2 Gbmaj7:2 Bbm7 Db/F Ab/C Gbmaj7 Ab7sus4 Dbadd9';p=prog(c)
    a='_:1 C5:3 | G4:1 B4 C5 A4 | C5:2 D5:.5 E5 D5:1 | E5:2 C5:.5 A4 G4:1 | G4:2 B4:.5 D5 B4:1 | D5:2 C5:.5 A4 F4:1 | G4:2 A4:.5 C5 D5:1 | E5:4'
    piece('mirror',58,p,arp(p,'piano',[0,1,2,3,4,3,2,1],.27,37,.5,2.6)+pad(p,.21,56,75,3),M(a,'flute',.44,1)+M(a,'violins',.38,1,32)+M(a,'piano',.24,13,32),rub=.05)
def bloom():
    c=tr(CA+' '+CB,2);p=prog(c)
    piece('bloom',80,c,pad(p,.36,50,76,4)+arp(p,'harp',[0,1,2,3,4,3,2,3],.34,38,.5,2.6)+bass(p,[(0,0,3.4,1)],v=.42),
      M(THEME,'violins',.50,2)+M(THEME,'cellos',.34,-10)+M(THEME,'flute',.24,14)+M(BRIDGE,'violins',.46,2,32)+M(BRIDGE,'flute',.30,2,32)+under(M(BRIDGE,'horn',.3,2,32),p,'horn',.26)+arp([q for q in p if q['b']>=32],'piano',[None,3,None,4,None,3,None,4],.24,50,.5,1.6))
def credits():
    c=tr(CA+' '+CB+' '+CA,7);p=prog(c)
    piece('credits',100,c,bass(p,[(0,0,1,1),(2,1,1,.75)],v=.50)+comp(p,[1,3],'vpizz',.32,59,76,3,.3)+pad(p,.18,52,72,3)+arp(p,'harp',[0,None,None,2,None,3,None,2],.28,43,.5,1.8),
      M(THEME,'clarinet',.48,-5)+M(BRIDGE,'recorder',.46,7-12,32)+M(THEME,'flute',.46,7,64)+M(THEME,'clarinet',.36,-5,64))
def audition():
    c='C C/B Am7 Am7/G Fmaj7 C/E Dm7 G7 C C/B Am7 Am7/G Fmaj7:2 G7:2 C Fmaj7 G7sus4';p=prog(c)
    a='_:1 G4:.5 A4 C5:2 | B4:1 A4:.5 B4 G4:2 | _:1 A4:.5 B4 C5:2 | E5:1 D5:.5 C5 D5:2 | _:1 C5:.5 D5 E5:2 | G5:1 E5:.5 D5 E5:2 | F5:1 E5:.5 D5 C5:1 A4 | B4:3 _:1 | _:1 G4:.5 A4 C5:2 | B4:1 A4:.5 B4 G4:2 | A4:1 C5 E5:2 | D5:1 C5 G4:2 | A4:1 C5 B4 D5 | C5:3 _:1 | _:4 | _:4'
    piece('audition',88,p,comp(p,[0,2],'piano',.28,55,72,3,1.6,.02)+bass(p,[(0,0,1.8,1),(2,1,1.4,.6)],v=.42)+pad(p,.13,52,70,3),M(a,'clarinet',.42,0,0,16)+M('_:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 _:4 E5:1 G5 C6:2 B5:2 G5','harp',.34))
def small():
    c=tr(CA+' '+CB,7);p=prog(c)
    piece('small',96,c,bass(p,[(0,0,.6,1),(1.5,1,.4,.6),(2,0,.6,.8)],'cpizz',.46,43)+arp(p,'marimba',[None,2,None,3,None,2,None,None],.30,55,.5,.8)+comp(p,[1,3],'vpizz',.24,66,81,3,.25),
      M(THEME,'bassoon',.42,-17,0,16,.7)+M(BRIDGE,'flute',.40,7,32,16,.8)+under(M(BRIDGE,'flute',.3,7,32),p,'clarinet',.26))
def dream():
    c='Fmaj7#11 G/F Em7 Am9 Fmaj7 G/F Em7 Am9 Dm9 Em7 Fmaj7 Gsus4:2 G:2';p=prog(c)
    piece('dream',60,p,arp(p,'harp',[0,1,2,3,4,3,2,None],.33,41,.5,3.2)+pad(p,.25,57,79,4,('violas','violas','violins'),(57,66)),
      M('_:2 B4:2 | D5:4 | G5:3 E5:1 | C5:4 | _:2 E5:2 | D5:4 | B4:3 D5:1 | E5:4 | F5:3 E5:1 | G5:4 | A5:3 G5:1 | D5:2 B4','flute',.38,0,0,16)+arp(p,'vibes',[None,None,None,None,None,4,None,3],.13,53,.5,2))
def book():
    c=CB+' '+CA;p=prog(c)
    piece('book',66,c,arp(p,'piano',[0,1,2,None,3,None,2,None],.30,41,.5,2.6)+pad(p,.17,52,71,3),M(BRIDGE,'piano',.44,0)+M(THEME,'piano',.42,12,32)+M(THEME,'cellos',.26,0,32),rub=.05)
def hum():
    c=CA+' '+CA;p=prog(c)
    piece('hum',72,c,M(THEME,'recorder',.46,0)+M(THEME,'recorder',.44,0,32),pad(p,.22,50,70,3)+arp(p,'harp',[0,None,1,None,2,None,3,None],.30,43,.5,2.6),rub=.05)
ORDER=[title,morning,rain,golden,roots,studio,boss,paper,chase,mirror,bloom,credits,audition,small,dream,book,hum]
HEAD="'use strict';\n/* Flower Guy: the music. One tune runs through the whole game: on a recorder in the meadow, in the strings at sunset,\n   as a lullaby on the title page, backwards at the mirror, and all of it together at the end.\n   The pieces themselves are in music/. This file is made by tools/music/scores.py and only says how fast each one is,\n   how many beats long, and which chord is sounding from which beat, so that everything else in the game can stay in tune with it. */\nconst TRACKS={\n"
def js():
    o=[]
    for k,t in T.items():o.append(' %s:{bpm:%s,len:%g,ch:[%s]}'%(k,t['bpm'],size(t['p']),','.join('[%g,%s]'%(c['b'],json.dumps(c['pc'],separators=(',',':'))) for c in t['p'])))
    return ',\n'.join(o)
if __name__=='__main__':
    import time
    from concurrent.futures import ProcessPoolExecutor
    want=sys.argv[1:];[f() for f in ORDER]
    def one(k):
        t0=time.time();t=T[k];n=size(t['p']);o=dict(swing=t.get('swing',0),rub=t.get('rub',0));bed=S.soften(S.play(t['bed'],n,t['bpm'],**o));tune=S.soften(S.play(t['tune'],n,t['bpm'],**o))
        lb,lt=S.lufs(bed),S.lufs(tune);a=S.save(k,bed,64,-23);b=S.save(k+'2',tune,56,-24.5);return f"{k.ljust(9)} {n*60/t['bpm']:5.1f} s  bed {lb:.1f} tune {lt:.1f}  {(a+b)//1024} KB  {time.time()-t0:.0f} s"
    globals()['one']=one
    for k in T:
        if not want or k in want:print(one(k),flush=True)
    import os;open(os.path.join(S.HERE,'..','..','js','tracks.js'),'w').write(HEAD+js()+'\n};\n')
