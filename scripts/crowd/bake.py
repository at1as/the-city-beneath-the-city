"""Bake CC0 MakeHuman proxy layers into fully dressed commuter meshes.
Usage and inputs in SOURCES.md. Requires numpy and scipy.
"""
from pathlib import Path
from functools import lru_cache
import json, re, struct, zlib
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial.transform import Rotation

rig = json.load(open('skel.json'))
tiles = json.load(open('tiles.json'))
weights = np.zeros((19158, 15))
for k, things in json.load(open('weights.json'))['weights'].items():
    i = 3 if k.endswith('.L') else 9
    if k.startswith('upperleg'): bone=i
    elif k.startswith('lowerleg'): bone=i+1
    elif k.startswith(('foot','toe')): bone=i+2
    elif k.startswith('upperarm'): bone=i+3
    elif k.startswith('lowerarm'): bone=i+4
    elif k.startswith(('finger','metacarpal','wrist')): bone=i+5
    elif k.startswith(('root','pelvis','spine05','spine04')): bone=0
    elif k.startswith(('spine','neck01','breast','clavicle','shoulder')): bone=1
    else: bone=2
    for idx,value in things: weights[idx,bone]+=value

@lru_cache(None)
def obj(file):
    verts,uv,tri=[],[],[]
    for line in open(file):
        if file=='base.obj' and line.startswith('g helper'): break
        if line.startswith('v '): verts.append(list(map(float,line.split()[1:4])))
        if line.startswith('vt '): uv.append(list(map(float,line.split()[1:3])))
        if line.startswith('f '):
            row=[tuple(int(i)-1 for i in c.split('/')[:2]) for c in line.split()[1:]]
            for k in range(2,len(row)): tri.append((row[0],row[k-1],row[k]))
    return np.array(verts),np.array(uv),np.array(tri)
base,bodyUV,bodyTri=obj('base.obj')
print(base.shape,bodyTri.shape,bodyTri[:,:,0].max())
def unit(a): return a/np.maximum(1e-9,np.linalg.norm(a,axis=-1,keepdims=True))
@lru_cache(None)
def target(name):
    d=np.loadtxt(name+'.target')
    v=np.zeros_like(base)
    v[d[:,0].astype(int)]=d[:,1:]
    return v

def garment(path,body):
    name=path.split('/')[-1]
    file='sys/'+path+'/'+name
    v,uv,f=obj(file+'.obj')
    data=open(file+'.mhclo').read()
    scale=np.ones(3)
    for axis,a,b,size in re.findall(r'([xyz])_scale\s+(\d+)\s+(\d+)\s+([\d.]+)',data):
        j='xyz'.index(axis)
        scale[j]=abs(body[int(a),j]-body[int(b),j])/float(size)
    lines,_,hide=data.partition('delete_verts')
    rows=[]
    for value in lines.split('verts 0')[1].splitlines():
        v0=value.split()
        if v0 and v0[0].isdigit():
            rows.append(list(map(float,v0[:9])) if len(v0)>1 else [int(v0[0]),0,0,1,0,0,0,0,0])
    assert len(rows)==len(v),name
    p=np.array(rows)
    ids=p[:,:3].astype(int)
    factors=p[:,3:6,None]
    points=(body[ids]*factors).sum(1)+p[:,6:9]*scale
    w=(weights[ids]*factors).sum(1)
    missing=w.max(axis=1)<0.3
    if missing.any():
        nearest=cKDTree(body[:13380]).query(points[missing])[1]
        w[missing]=weights[nearest]
    deleted=np.zeros(len(body),bool)
    for (lo,hi) in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',hide):
        deleted[int(lo):int(hi or lo)+1]=True
    return (points,uv,f,w,name),deleted

# Align the source A-pose once so every skeleton starts in a relaxed pose.
def swing(u,v):
    a,b=unit(u),unit(v)
    axis=np.cross(a,b)
    return Rotation.from_rotvec(unit(axis)*np.arccos(np.clip(a@b,-1,1))).as_matrix()

# Separate the head island from the body UVs before hiding skin under clothes.
uvs=bodyTri[:,:,1]
graph=coo_matrix((np.ones(uvs.size),(uvs.ravel(),uvs[:,[1,2,0]].ravel())),
                 shape=(len(bodyUV),len(bodyUV)))
_,islands=connected_components(graph,directed=False)
head_uv=islands==islands[bodyUV[:,0].argmax()]
assert head_uv.sum()>2000

# Lid weights and the smile target travel with the skinned mesh. A neutral
# face remains the reference, so gait animations need no separate face rig.
expression=np.zeros((len(base),2))
for key, values in json.load(open('weights.json'))['weights'].items():
    if key.startswith(('orbicularis03','orbicularis04')):
        for i,w in values:
            expression[i,0]+=w*(-1 if '03' in key else .34)
expression[:,1]=target('mouth-angles-up')[:,1]/.053

def bake(i,skin,look,cut,shoe,build,muscle,shape):
    face=tiles['skins'][skin]
    age,family,sex=face.rstrip('2').split('_')
    maturity={'old':.86, 'middleage':.38,'young':.04}[age]
    rng=np.random.default_rng(1023+97*i)
    def signed(name,value):
        return abs(value)*target(name+('-incr' if value>0 else '-decr'))
    def form(group):
        return (1-maturity)*target(group+'-'+sex)+maturity*target(group+'-'+sex+'-old')
    other=rng.choice([g for g in ('caucasian','african','asian') if g!=family])
    mix=rng.uniform(.04,.32)
    acc=base+(1-mix)*form(family)+mix*form(other)
    acc+=abs(build)*target('universal-'+sex+'-young-averagemuscle-'+('min' if build<0 else 'max')+'weight')
    acc+=muscle*target('universal-'+sex+'-young-maxmuscle-averageweight')
    acc+=signed('torso-vshape',rng.uniform(-.22,.41))
    acc+=signed('measure-hips-circ',rng.uniform(-.22,.3))
    acc+=target('head-'+shape)*rng.uniform(.55,1.02)
    acc+=target('head-age-incr')*.23*maturity
    for feature in ['chin-width','chin-prominent','nose-scale-depth','nose-scale-horiz','mouth-scale-horiz']:
        acc+=signed(feature,rng.uniform(-.59,.61))
    acc+=target('nose-curve-convex')*rng.uniform(0,.51)
    acc+=target('nose-point-up')*rng.uniform(0,.42)
    acc+=target('chin-triangle')*rng.uniform(0,.47)
    acc+=target('mouth-laugh-lines-in')*maturity*.6
    acc+=target('mouth-angles-up')*rng.uniform(.06,.36)
    cheek,roundness,eyes=rng.uniform(.02,.48,3)
    for side in ['l-','r-']:
        acc+=cheek*target(side+'cheek-bones-incr')
        acc+=roundness*target(side+'cheek-volume-incr')
        for j in (1,2,3):acc+=eyes*target(side+'eye-height'+str(j)+'-decr')
    suit=tiles['suits'][look]
    layers=[]
    hidden=np.zeros(len(base),bool)
    for name in ['clothes/'+suit,'clothes/shoes0'+str(shoe),'hair/'+tiles['hair'][cut],
                 'eyes/low-poly','eyebrows/eyebrow%03d'%(1+2*(i%6))]:
        mesh,mask=garment(name,acc)
        hidden|=mask
        layers.append(mesh)
    bodyFaces=bodyTri[~hidden[bodyTri[:,:,0]].all(1)]
    layers.append((acc,bodyUV,bodyFaces,weights,face))
    def joint(key):
        ref=rig['bones'][key]['head']
        return acc[rig['joints'][ref]].mean(0)
    origin=(joint('upperleg01.L')+joint('upperleg01.R'))*.5
    bones=[(origin,origin,np.eye(3))]
    for key in ['spine03','neck03']:
        h=joint(key)
        bones.append((h,h,np.eye(3)))
    for a,side in [(1,'.L'),(-1,'.R')]:
        hip,knee,ankle,shoulder,elbow,wrist,finger=[joint(s+side) for s in
            ('upperleg01','lowerleg01','foot','upperarm01','lowerarm01','wrist','finger3-1')]
        def segment(p,q,r,station):
            roll=swing(q-p,np.array(r,dtype=float))
            bones.append((p,station,roll))
            return station+roll@(q-p)
        k=segment(hip,knee,[-.12*a,-4,.14],hip)
        ankle0=segment(knee,ankle,[-.08*a,-4,-.14],k)
        bones.append((ankle,ankle0,Rotation.from_rotvec([0,a*.065,0]).as_matrix()))
        upper=segment(shoulder,elbow,[a*(.51+max(0,build)*.42+muscle*.17),-3,-.28],shoulder)
        lower=segment(elbow,wrist,[a*.055,-3,.57],upper)
        turn=swing(finger-wrist,np.array([a*.038,-1,.06]))
        bones.append((wrist,lower,turn))
    # Rest-pose normals are smoothed across UV seams, with creasing from nearby surfaces.
    def toPose(x,skin):
        return sum((skin[:,b,None]*((x-h)@r.T+t)) for b,(h,t,r) in enumerate(bones))
    parts=[]
    for k,(v,uv,tris,w,name) in enumerate(layers):
        vi=tris[:,:,0]
        vs,indices=np.unique(vi,return_inverse=True)
        indices=indices.reshape(-1,3)
        w=w[vs].clip(0,1)
        if k in [2,3,4]: w[:]=0; w[:,2]=1
        if k==2 and cut in [7,8,9]:
            # Let the head carry the roots and the torso support the lengths.
            drop=np.clip((bones[2][0][1]+.55-v[vs,1])/1.32,0,1)
            w[:,1]=drop*drop*(3-2*drop)
            w[:,2]=1-w[:,1]
        w/=np.maximum(w.sum(1,keepdims=True),1e-6)
        assert w.sum(1).min()>.99
        x=toPose(v[vs],w)
        if k==2 and cut in [5,6]:
            # Part the fringe above the eye, leaving room for the frames.
            eye=joint('eye.L')
            front=np.clip((x[:,2]-eye[2]+.38)/.47,0,1)
            near=np.clip(1-abs(x[:,1]-eye[1])/1.05,0,1)
            x[:,0]-=front*near*np.clip((x[:,0]+1.)*1.4,0,1)*(.59 if cut==5 else .32)
            if i in [14,18]:
                x[:,0]*=-1
                indices=indices[:,::-1]
                tris=tris[:,::-1,:]
        if k==5:
            # Curl and gather the fingers beyond the wrist instead of leaving a spread palm.
            for side,idx in [(1,8),(-1,14)]:
                wrist=bones[idx][1]
                delta=x-wrist
                factor=np.clip(w[:,idx],0,1)
                dist=np.maximum(0,-delta[:,1])
                curl=np.clip((dist-1.02)/.9,0,1)
                x[:,0]-=(.13*delta[:,0]+side*.22*curl**2)*factor
                x[:,1]+=(.052*dist+.165*curl**2)*factor
                x[:,2]-=(.25*delta[:,2]-.10*curl)*factor
        if k==1:
            # Bring the sock inside the cuff of a full-length trouser leg.
            if look not in [6,7]:
                ankle=np.where(x[:,0]>0,bones[5][1][0],bones[11][1][0])
                taper=np.clip((x[:,1]-bones[5][1][1]-.05)/.6,0,1)
                x[:,0]-=(x[:,0]-ankle)*.42*taper
                x[:,2]-=(x[:,2]-bones[5][1][2])*.49*taper
        norm=np.zeros_like(x)
        a,b,c=x[indices.T]
        faceN=unit(np.cross(b-a,c-a))
        for id in indices.T: np.add.at(norm,id,faceN)
        norm=unit(norm)
        uvpairs,inv=np.unique(tris.reshape(-1,2),axis=0,return_inverse=True)
        lookup=np.searchsorted(vs,uvpairs[:,0])
        uv=uv[uvpairs[:,1]].copy()
        uv[:,1]=1-uv[:,1]
        sx,sy,scale=tiles['tiles'][name]
        uv=uv.clip(.002,.998)
        if k==5:
            mask=head_uv[uvpairs[:,1]]
            uv[~mask]=uv[~mask]*scale+[sx,sy]
            hx,hy,hs=tiles['tiles'][name+'-head']
            uv[mask]=(uv[mask]-[.625,327/2048])*[hs/.375,768/4096*2048/1476]+[hx,hy]
            assert np.all(uv[mask]>=[hx,hy]) and np.all(uv[mask]<=[hx+hs,hy+768/4096])
        else: uv=uv*scale+[sx,sy]
        tag=np.full(len(x),[1,3,4,5,7,0][k])
        if k==0:
            rows=indices.ravel()
            graph=coo_matrix((np.ones(len(rows)),(rows,indices[:,[1,2,0]].ravel())),shape=(len(vs),len(vs)))
            count,partsID=connected_components(graph,directed=False)
            for component in range(count):
                sub=partsID==component
                if count>1 and v[vs[sub],1].max()<3:tag[sub]=2
            if count==1:tag[v[vs,1]<origin[1]+.56]=2
        face_anim=np.zeros((len(lookup),2))
        if k==5:
            tag[lookup[mask]]=6
            face_anim=expression[uvpairs[:,0]]
        parts.append((x,norm,w,tag,uv,lookup,inv.ravel(),face_anim))
    points=np.vstack([p[0] for p in parts])
    ground=parts[1][0][:,1].min()
    stature=(points[:,1].max()-ground)
    factor=(1.785 if sex=='male' else 1.667)/stature
    def metres(p): return (p-[0,ground,origin[2]])*factor
    # Cone of occlusion near folds, hairline, collar and feet.
    tree=cKDTree(points)
    out=[]; index=[]; count=0
    for k,(x,norm,w,tag,uv,ix,tri,anim) in enumerate(parts):
        dist,idx=tree.query(x,k=28)
        occ=np.maximum(0.,(unit(points[idx]-x[:,None,:])*norm[:,None,:]).sum(2)-.14)
        occl=(occ*np.exp(-dist*2.8)).mean(1)
        ao=(1-occl*2.25).clip(.47,1)
        if k==2: ao=np.maximum(.72,ao)
        if k in (3,4): ao[:]=1
        p=metres(x[ix])
        weights3=np.argsort(-w[ix],axis=1)[:,:3]
        w3=np.take_along_axis(w[ix],weights3,axis=1)
        w3/=w3.sum(1,keepdims=True)
        def pack(values,typ): return np.rint(values).astype(typ).view('u1').reshape(len(p),-1)
        out.append(np.hstack([pack(p*15000,'<i2'),pack(uv*65535,'<u2'),pack(norm[ix]*127,'i1'),
                              pack(ao[ix]*255,'u1'),pack(tag[ix],'u1'),pack(weights3,'u1'),
                              pack(w3[:,:2]*255,'u1'),pack(anim.clip(-1,1)*127,'i1')]))
        index.append(tri+count)
        count+=len(ix)
    v=np.vstack(out)
    idx=np.hstack(index).astype('<u2')
    assert v.shape[1]==22 and count<65536
    pivots=np.round(metres(np.array([t for h,t,r in bones])),5).tolist()
    print(face,suit,cut,count,len(idx)//3)
    eye=metres(joint('eye.L'))
    chin=metres(acc[991])
    return dict(look=look,skin=skin,cut=cut,sex=sex,age=age,build=build,muscle=muscle,
                eye=eye.round(5).tolist(),chin=chin.round(5).tolist(),
                bones=pivots,n=count,m=len(idx),height=round(stature*factor,4)),v.tobytes()+idx.tobytes()

# Skin, outfit, hair, shoes, build, muscle and head contour.
designs=[
 (0,0,1,1,.12,.19,'rectangular'),(1,3,4,5,-.29,.14,'oval'),
 (2,4,3,4,.31,.02,'square'),(3,6,6,4,.03,.07,'diamond'),
 (4,2,0,2,.61,.21,'round'),(5,5,9,6,.17,.21,'invertedtriangular'),
 (6,1,3,4,.54,0,'square'),(7,0,9,1,.54,.09,'oval'),
 (8,8,2,5,-.09,.58,'diamond'),(19,7,7,5,-.19,.23,'round'),
 (9,1,1,2,-.28,.14,'rectangular'),(10,3,5,6,.03,.15,'oval'),
 (11,2,0,3,.73,.04,'square'),(12,5,4,1,.6,.07,'diamond'),
 (13,0,5,4,.21,0,'round'),(14,2,1,2,-.33,.02,'rectangular'),
 (15,4,0,4,.36,.14,'oval'),(16,1,4,1,.31,.04,'invertedtriangular'),
 (17,5,6,2,.5,0,'round'),(18,10,3,3,-.13,.32,'square'),
 (19,3,8,6,.32,.09,'invertedtriangular'),(8,9,4,1,.23,.27,'round'),
 (9,0,3,5,.59,.02,'oval'),(10,6,7,4,-.25,.12,'rectangular'),
 (18,3,2,6,-.18,.28,'diamond'),(1,7,9,5,.33,.23,'square'),
 (0,8,0,5,.36,.27,'round'),(3,5,8,1,-.39,.09,'oval'),
 (11,4,2,4,.09,.15,'rectangular'),(5,9,7,6,.42,.11,'round'),
 (4,3,1,1,-.21,.49,'invertedtriangular'),(12,6,5,4,.12,.24,'oval')
]
if __name__=='__main__':
    meta=[]; buf=bytearray()
    for i,d in enumerate(designs):
        h,data=bake(i,*d);meta.append(h);buf.extend(data)
    Path('people.bin').write_bytes(buf)
    Path('people.json').write_text(json.dumps(meta))
