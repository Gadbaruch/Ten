import subprocess, sys, os, numpy as np
SR = 48000; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = R+'/samples/oneshots/'
def ld(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', S+f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32); return x/np.abs(x).max()
def bed():
    o = np.zeros((4*SR, 2)); k, c, h = ld('kick/tr8-kick-08.flac'), ld('clap/tr808-clap-01.flac'), ld('hat-closed/tr808-hat-closed-01.flac')
    def put(x, beat, g, pan=0):
        i = int(beat*.5*SR); idx = (i+np.arange(len(x))) % len(o)
        np.add.at(o[:, 0], idx, x*g*(1-max(0, pan))); np.add.at(o[:, 1], idx, x*g*(1+min(0, pan)))
    for b in (0, 2.5, 4, 5.75, 6.5): put(k, b, .5)
    for b in (1, 3, 5, 7): put(c, b, .22)
    for i in range(16): put(h, i*.5+(.0 if i % 2 == 0 else .03), .07 if i % 2 == 0 else .11, .2)
    return o
