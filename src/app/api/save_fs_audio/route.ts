import fs from 'fs';
import path from "path";
import { NextResponse } from 'next/server';

export async function GET() {

  return new NextResponse();
}

export async function POST(req) {
  try {
    const formData = await req.formData();

    const audioFileBlob = formData.get('file') as File;
    const session_id = formData.get('session_id')
    const file_name = formData.get('file_name') + ".wav";
    const moduleId = formData.get("moduleId");

    if (!audioFileBlob) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    const bytes = await audioFileBlob.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', moduleId, session_id);
      const filePath = path.join(uploadDir, file_name);
      // await fs.mkdir(uploadDir, { recursive: true });
      
      // if (fs.existsSync(existingFilePath)) {
      //   console.log("current path ", existingFilePath)
      //   const existingFileBuffer =  await fs.readFileSync(existingFilePath);
      //   console.log("next time visit file already exits  ");
      //   const updatedBuffer = Buffer.concat([Buffer.from(existingFileBuffer), buffer]);
      //   await fs.writeFileSync(existingFilePath, updatedBuffer );
      //   console.log("existing file and successfully ended ")
      // }
      // else {
      //   console.log("file doesnt exist , first time visit");
      //   if (!fs.existsSync(uploadDir)) {
      //     await fs.mkdirSync(uploadDir, { recursive: true });
      //   }
      //   const filePath = path.join(uploadDir, file_name);
      //   // Write file
      //   await fs.writeFileSync(filePath, buffer);
      // }

      if (!fs.existsSync(uploadDir)) {
        await fs.mkdirSync(uploadDir, { recursive: true });
      }
      await fs.writeFileSync(filePath, buffer); // Replaces the existing file


    }
    catch(error) {
      console.log("in catch statement, unable to append data " , error.message || error )
    }
    return NextResponse.json({
      success: true,
      fileName: "abc"
  }); 
  }
  catch (error) {
    console.log("unable to save the audio " , error);
    return NextResponse.json({
      success: true,
      fileName: "abc"
  });
  }
}
