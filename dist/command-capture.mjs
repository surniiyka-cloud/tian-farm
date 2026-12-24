// Client-side action capture is not authorization. The server independently
// dispatches only allowlisted commands against its own state and clock.
let commands=null;
export function beginCommands(){commands=[];}
export function endCommands(){const result=commands||[];commands=null;return result;}
export function recordCommand(kind,args=[]){if(commands)commands.push({kind,args});}
