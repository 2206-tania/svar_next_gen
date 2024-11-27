import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const data = await request.json();

    // Here you would typically save the conversation data to a database
    // For demonstration, we will just log it to the console
    console.log(data);

    return NextResponse.json({ message: 'Conversation saved successfully!' });
}