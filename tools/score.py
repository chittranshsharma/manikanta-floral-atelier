import numpy as np, wave
np.random.seed(17)
sr=44100
pi=np.pi
n=sr*32
mix=np.zeros((n,2))
def play(start,note,dur,vol,pan=0,kind="pluck",slide=0):
 t=np.arange(int(dur*sr))/sr
 f=220*2**((note-57)/12)
 ph=2*pi*f*t
 if kind=="pad":
  a=sum(np.sin(ph*r) for r in (1.0017,0.998,.9997))*.32+.21*np.sin(ph*2.0025)
  a*=np.sin(pi*t/dur)**1.5
 elif kind=="flute":
  ph+=.15*np.sin(t*31)*np.minimum(1,t*1.7)-slide*2*pi*f*.004*(1-np.exp(-t*13))
  a=np.sin(ph)+.17*np.sin(2*ph)+.054*np.sin(3*ph)+np.random.randn(len(t))*.013
  a*=np.minimum(1,t*9)*np.minimum(1,(dur-t)*3)*(.9+.05*np.sin(t*16))
 else:
  a=sum(v*np.sin(ph*k*(1+.00006*k*k))*np.exp(-t*(1+k*.45)) for k,v in enumerate([0,1,.36,.19,.11,.059,.04,.03]))
  a+=.14*np.sin(ph*1.004)*np.exp(-t*1.18)
  a*=np.minimum(1,t*85)*np.minimum(1,(dur-t)*6)
 ind=(np.arange(len(t))+int(sr*start))%n
 mix[ind]+=a[:,None]*vol*np.sqrt([1-pan,1+pan])
for bar,ch in enumerate([(50,57,62,66,69),(45,52,61,64,69),(47,54,62,66,71),(43,50,59,62,69),(50,57,62,66,73),(47,54,62,66,69),(43,50,59,62,67),(45,52,61,64,69)]):
 for k,m in enumerate(ch):play(bar*4-1.3,m,6.6,.086 if k<2 else .041,(-1)**k*.44,"pad")
 for j,k in enumerate((0,1,3,2,4,1,2,3)):
  play(4*bar+j*.5+.014*np.sin(bar*8+j),ch[k],3.2,[.21,.096,.12,.09,.125,.082,.13,.08][j],(k-2)*.25)
 for d in (0,1.5,2.5,3.5): play(bar*4+d,74 if d==0 else 69,2,.032,-.64)
for s,p,l,g in [(1,66,1.4,1),(2.38,69,.62,0),(3,71,1.5,1),(4.46,69,.7,-1),(5.14,64,1.7,-1),(7.5,62,.56,0),(8,66,1.5,1),(9.4,69,.75,1),(10,71,1.4,1),(11.3,74,1.65,1),(13,71,1,-1),(14,69,1.8,-1),(16,74,1.6,1),(17.5,76,.6,1),(18,78,1.4,1),(19.33,76,.7,-1),(20,74,2,-1),(22,71,1.6,-1),(23.5,69,.65,0),(24,71,1.52,1),(25.44,69,.62,0),(26,66,1.6,-1),(27.5,64,1,0),(28.45,62,2.8,-1)]:
 play(s,p,l,.115 if p<74 else .078,.11,"flute",g)
for s in [0,8,16,24]:
 for i,p in enumerate([74,78,81,86]):play(s+i*.115,p,3,.053,.6-i*.36)
dry=mix.copy()
for i in range(60):
 delay=np.random.uniform(.045,1.95)
 mix+=np.roll(dry[:,::(-1 if i%2 else 1)],int(sr*delay),axis=0)*np.exp(-delay*1.9)*.168
for i in [.375,.75,1.125]:mix+=np.roll(dry[:,::-1],int(sr*i),axis=0)*.3**(i/.375)
a=np.tanh(mix*1.7)
a*=.87/abs(a).max()
a*=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/1750)[:,None]
with wave.open("score.wav","wb") as w:
 w.setparams((2,2,sr,n,"NONE",""));w.writeframes((a*32767).astype("<i2").tobytes())
