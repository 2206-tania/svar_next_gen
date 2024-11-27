import type { NextApiRequest, NextApiResponse } from 'next'
import { NextResponse } from 'next/server';

export async function GET(req: NextApiRequest) {
    if (req.method === 'POST') {
        // Process a POST request
        // console.log(req)
        console.log("hello")
    } else {
        // Handle any other HTTP method
        console.log("getttt")
    }
    return new NextResponse();
}

export async function POST(req : any) {
    try {
        const formData = await req.formData();
        console.log("processed form data" , formData)

        const audioFile = formData.get('file') as File;
        const session_id = formData.get('session_id')
        let file_name = formData.get('file_name') + ".wav";
        const moduleId = formData.get("moduleId");
        
        console.log("audioFileee", audioFile)
        if (!audioFile) {
            return NextResponse.json(
                { error: 'No audio file provided' },
                { status: 400 }
            );
        }

        const bytes = await audioFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Save file to server
        const path = require('path');
        const fs = require('fs');

        // Create uploads directory if it doesn't exist
        const uploadDir = path.join(process.cwd(), 'public', 'uploads' ,moduleId , session_id );
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filePath = path.join(uploadDir, file_name);

        // Write file
        fs.writeFileSync(filePath, buffer);

        return NextResponse.json({
            success: true,
            fileName: "abc"
        });
    }

    catch (error) {
        console.error('Error saving audio:', error);
        return NextResponse.json(
            { error: 'Error saving audio file' },
            { status: 500 }
        );


    }
}