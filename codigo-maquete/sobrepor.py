import sys,json,pymupdf
H=3370.39; S=1.4173228/(8525/820*.144); OX,OY=800-S*2635,11703-S*12105; k=820/8525
def pt(x,z):
    u=x/k+4031; v=(900-z)/k+12484
    return pymupdf.Point((u*S+OX)*.144, H-(v*S+OY)*.144)
doc=pymupdf.open(sys.argv[1]); p=doc[0]; d=json.load(open(sys.argv[2]))
def ret(x0,z0,x1,z1,c,f,o):
    r=pymupdf.Rect(pt(x0,z0),pt(x1,z1)); r.normalize(); p.draw_rect(r*p.derotation_matrix if p.rotation else r,color=c,fill=f,width=.4,fill_opacity=o)
for w in d['paredes']:
    vs=sorted((v[0],v[1]) for v in w['v']); q=w['a0']; seg=[]
    for a,b in vs: seg.append((q,a)); q=b
    seg.append((q,w['a1']))
    for a,b in seg: ret(*((a,w['c0'],b,w['c1']) if w['eixo']=='x' else (w['c0'],a,w['c1'],b)),(1,0,0),(1,0,0),.35)
for r in d['pilares']: ret(*r,(1,0,0),(1,0,0),.35)
for g,*r in d['s']:
    if g=='mobilia': ret(*r,(0,.5,0),(0,.8,0),.25)
a,b=pt(-40,-40),pt(860,1880); cl=pymupdf.Rect(a,b); cl.normalize()
p.get_pixmap(clip=cl,dpi=int(72*1500/cl.height)).save(sys.argv[3]); print(cl)