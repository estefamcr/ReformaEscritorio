import sys,pymupdf
H=3370.39; S=1.4173228/(8525/820*.144); OX,OY=800-S*2635,11703-S*12105
# cm: x a partir da face externa esquerda, z a partir da borda da garagem (fundos) em direcao a frente
def cm(p):
    u=(p.x/.144-OX)/S; v=((H-p.y)/.144-OY)/S
    k=820/8525
    return (u-4031)*k, 900-(v-12484)*k
p=pymupdf.open(sys.argv[1])[0]
seen={}
for g in p.get_drawings():
    lay=g['layer']; c=g['color'] or g['fill']; c=tuple(round(q,2) for q in c) if c else None
    if c==(0.5,0.5,0.5) and False: continue
    for it in g['items']:
        if it[0]=='l': a,b=cm(it[1]),cm(it[2])
        elif it[0]=='re': a,b=cm(it[1].tl),cm(it[1].br)
        else: continue
        dx,dz=abs(a[0]-b[0]),abs(a[1]-b[1])
        if it[0]=='l' and min(dx,dz)>.4: continue
        if max(dx,dz)<9: continue
        x0,x1=sorted((a[0],b[0])); z0,z1=sorted((a[1],b[1]))
        if x0<-3 or x1>823 or z0<-3 or z1>1835: continue
        seen[(it[0],round(x0),round(z0),round(x1),round(z1))]=(lay,c)
for k,v in sorted(seen.items(),key=lambda t:(t[0][2],t[0][1])): print(*k,v[1],v[0] or '')
