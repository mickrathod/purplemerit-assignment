import { NextResponse } from 'next/server';

export async function POST(request:Request) {
  const input:unknown=await request.json().catch(()=>null);
  const allowed = ['save-settings','accept','decline','join-demo','remind-demo'] as const;
  if(!input||typeof input!=='object'||Object.keys(input).length!==2||
     !('demo' in input)||input.demo!==true||!('action' in input)||
     typeof input.action!=='string'||!(allowed as readonly string[]).includes(input.action)) {
    return NextResponse.json({ok:false},{status:400});
  }
  return NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}});
}
