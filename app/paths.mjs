import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const stateRoot=path.resolve(process.env.FLIP_STATE||path.join(projectRoot,'state'));
export const dataRoot=path.resolve(process.env.FLIP_DATA||path.join(projectRoot,'app','data'));
export const configPath=path.resolve(process.env.FLIP_CONFIG_PATH||path.join(projectRoot,'config','monitor.toml'));
export const pythonPath=process.env.FLIP_PYTHON||path.join(projectRoot,'.venv',process.platform==='win32'?'Scripts/python.exe':'bin/python');

export const port=Number(process.env.FLIP_PORT||4318);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid FLIP_PORT');
