import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function GET() {
    
    return new NextResponse();
}

export async function POST(req ) {
    try {
        const formData = await req.formData();

        const audioFile = formData.get('file') as File;
        const session_id = formData.get('session_id')
        const file_name = formData.get('file_name') + ".wav";
        const moduleId = formData.get("moduleId");
        
        if (!audioFile) {
            return NextResponse.json(
                { error: 'No audio file provided' },
                { status: 400 }
            );
        }

        const bytes = await audioFile.arrayBuffer();
        const buffer = Buffer.from(bytes);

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