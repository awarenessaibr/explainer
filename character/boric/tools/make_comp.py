import json, copy
src=json.load(open('/mnt/user-data/uploads/composition.json'))
man=json.load(open('/home/claude/rig/assets/manifest.json'))
tmpl=[l for l in src['layers'] if l['id']=='boric-face-face-base'][0]
ref=[l for l in src['layers'] if l['id']=='reference'][0]
def layer(id_,name,fn,part,group,variant,z,geo=None):
    l=copy.deepcopy(tmpl); l.update(id=id_,url=f'assets/{fn}',frames=[f'assets/{fn}'],name=name,part=part,group=group,variant=variant,z=z)
    if geo: l.update(x=geo['x_pct'],y=geo['y_pct'],w=geo['w_pct'],h=geo['h_pct'])
    else: l.update(x=0.0,y=0.0,w=100.0,h=100.0)
    return l
layers=[ref]
layers.append(layer('boric-body-body-main','Body pose 1','body-pose1.png','body','body','main',1))
layers.append(layer('boric-face-face-base','Face base (features removed)','face-base.png','face','face','base',2))
parts={'face':['boric-face-face-base'],'eyes':[],'pupils':[],'highlights':[],'eyelids':[],'brows':[],'mouth':[],'jaw':[],'teeth':[],'tongue':[],'mustache':[],'beard':[],'head':[],'body':['boric-body-body-main'],'hands':[],'ears':[],'neck':[],'fx':[]}
for name,m in man.items():
    id_=f"boric-{m['part']}-{name}"
    if m['part']=='eyes': id_=f"boric-eyes-eye-{name.split('-')[-1]}-open"
    elif m['part']=='pupils': id_=f"boric-pupils-pupil-{name.split('-')[-1]}-center"
    elif m['part']=='highlights': id_=f"boric-highlights-highlight-{name.split('-')[-1]}-lit"
    elif m['part']=='eyelids': id_=f"boric-eyelids-eyelid-{name.split('-')[-2] if False else name.split('-')[-1]}-{name.split('-')[1]}"
    elif m['part']=='mouth': id_=f"boric-mouth-mouth-{m['variant']}"
    elif m['part']=='brows': id_=f"boric-brows-brow-{name.split('-')[1]}-{m['variant']}"
    elif m['part']=='fx': id_=f"boric-fx-{name}"
    L=layer(id_,name.replace('-',' ').title(),m['file'],m['part'],m['group'],m['variant'],m['z'],m)
    layers.append(L); parts[m['part']].append(id_)
# eyelid ids: keep original naming eyelid-left-half etc.
for l in layers:
    if l['part']=='eyelids':
        side=l['group'].split('-')[1]; l['id']=f"boric-eyelids-eyelid-{side}-{l['variant']}"
parts['eyelids']=[l['id'] for l in layers if l['part']=='eyelids']
parts['fx']=[l['id'] for l in layers if l['part']=='fx']
order=['boric-eyelids-eyelid-left-half','boric-eyelids-eyelid-left-closed','boric-eyelids-eyelid-right-half','boric-eyelids-eyelid-right-closed']
parts['eyelids']=order
parts['brows']=[f'boric-brows-brow-{s}-{v}' for v in ['neutral','raised','furrowed','sad'] for s in ['left','right']]
parts['mouth']=[f'boric-mouth-mouth-{v}' for v in ['rest','a','e','i','o','u','mbp','fv','l','wq','smile','frown','open']]
ids=[l['id'] for l in layers]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
out=copy.deepcopy(src); out['layers']=layers
ch=out['characters'][0]; ch['parts']=parts
# the 'reference' composite now is full-figure pose1
json.dump(out,open('/home/claude/rig/composition.json','w'),indent=2)
# agent json: update parts + rigLayers
ag=json.load(open('/mnt/user-data/uploads/boric-agent.json'))
ag['characters'][0]['parts']=parts
ag['rigLayers']=[l['id'] for l in layers if l.get('rig')]
json.dump(ag,open('/home/claude/rig/boric-agent.json','w'),indent=2)
print(len(layers),'layers'); print({k:len(v) for k,v in parts.items() if v})
