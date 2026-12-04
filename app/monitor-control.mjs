import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';
let busy=false;
export async function controlMonitor(action){
  if(!['start','stop'].includes(action))throw Error('Choose Start or Stop.');
  if(busy)throw Error('A monitor command is in progress. Please wait.');
  busy=true;
  try{return await new Promise((resolve,reject)=>execFile('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('./monitor-control.ps1',import.meta.url)),'-Action',action],{windowsHide:true,timeout:35000,maxBuffer:16000},(error,stdout,stderr)=>{
    if(error)return reject(Error((stderr||stdout||error.message).trim().slice(-2000)));
    resolve({message:stdout.trim(),action});
  }));}finally{busy=false;}
}
