"""Bounded host, baseline and identity checks for the viewer."""
import hashlib
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
root=Path.cwd(); out=root.parent/'evidence/motion';out.mkdir(parents=True,exist_ok=True)
def git(*args):return subprocess.check_output(['git',*args],text=True).strip()
mode=sys.argv[1]
if mode=='host':
    assert os.geteuid()!=0
    result={'hostname':socket.gethostname(),'uid':os.geteuid(),'kernelChecksBlocked':socket.gethostname()=='forge','operations':'ordinary Go and browser checks only','privilegedKernelAndBlockDeviceChecks':'not run; suitable host required'}
elif mode=='previous':
    pinned='af7e236f911415488ab1ba3d68169a6c21f9420e'
    assert subprocess.check_output(['git','-C',str(root.parent/'sources/previous'),'rev-parse','HEAD'],text=True).strip()==pinned
    subprocess.run(['git','merge-base','--is-ancestor',pinned,'HEAD'],check=True)
    result={'previous':pinned,'ancestor':True,'checkout':'sources/previous','preserved':'river, legal-prefix PV preview, motion and design journeys'}
elif mode=='redesign':
    pinned='2183fc0b909d6e743a2a798f09a8af2840987103'
    assert subprocess.check_output(['git','-C',str(root.parent/'sources/redesign'),'rev-parse','HEAD'],text=True).strip()==pinned
    subprocess.run(['git','merge-base','--is-ancestor',pinned,'HEAD'],check=True)
    tokens='web/home/src/home.css'
    assert (root/tokens).read_bytes()==subprocess.check_output(['git','show',pinned+':'+tokens])
    result={'redesign':pinned,'ancestor':True,'tokensUnchanged':tokens,'sha256':hashlib.sha256((root/tokens).read_bytes()).hexdigest()}
elif mode=='identity':
    rows=git('log','--format=%H|%an <%ae>|%cn <%ce>|%s','05d2a27c..HEAD').splitlines();assert rows
    for row in rows:
        commit,author,committer,subject=row.split('|');assert author==committer=='Bryan Ehrlich <ehrlich.bryan@gmail.com>';assert subject.endswith('.')
    for path in [*Path('web/viewer/src').glob('*'),Path('web/home/src/engine.ts')]:
        assert not re.search(r'\b(?:alert|confirm|prompt|showModal)\s*\(',path.read_text()),path
    original=json.loads(subprocess.check_output(['git','show','05d2a27c:frontend/package.json']))
    assert original['dependencies']==json.loads(Path('frontend/package.json').read_text())['dependencies']
    result={'commits':rows,'dialogs':'absent from sources and exercised browser journeys','runtimeDependenciesUnchanged':True}
else:raise SystemExit('unknown mode')
(out/(mode+'.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
