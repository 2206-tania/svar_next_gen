import fs from 'fs';
import path from "path";
// import type { NextApiRequest, NextApiResponse } from 'next'
import { NextResponse } from 'next/server';


export async function GET() {

  return new NextResponse();
}

export async function POST(request) {
  try {
    // const response = NextResponse.json({ success: false, message: 'Failed to save logs' }, { status: 500 });
    // response.headers.set('Access-Control-Allow-Origin', '*'); // Allow all origins
    // response.headers.set('Access-Control-Allow-Methods', 'GET, POST'); // Allow specific methods
    const request_data = await request.json(); // Get the array of logs
    const logs = request_data["logs"]
    const session_id = request_data['session_id']
    const file_name = "logs.txt";
    const moduleId = request_data['moduleId'];
    
    // const logFilePath = path.join(process.cwd(), file_name);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', moduleId, session_id);
    if (!Array.isArray(logs) || logs.length === 0) {
      return NextResponse.json({ success: false, message: 'No logs provided' }, { status: 400 });
    }
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true }); // Create the directory if it doesn't exist
    }
    const logFilePath = path.join(uploadDir, file_name);
    if (!fs.existsSync(logFilePath)) {
      fs.writeFileSync(logFilePath, ''); // Create the file if it doesn't exist
    }

    // Append each log to the file
    const logContent = logs.join('\n') + '\n';
    fs.appendFileSync(logFilePath, logContent);

    return NextResponse.json({ success: true, message: 'Logs saved successfully' });
  } catch (error) {
    console.error('Error saving logs:', error);
    return NextResponse.json({ success: false, message: 'Failed to save logs' }, { status: 500 });
  }
}


export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  );
}