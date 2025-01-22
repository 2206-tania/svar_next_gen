"use client"
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";
import Success_Circle from "../../fs_new/success_circle/page";
import Speaking_Circle from "../../fs_new/speaking_circle/page";
import { ToastContainer } from "react-toastify";
// import {toast} from "react-toastify"
import 'react-toastify/dist/ReactToastify.css';

interface conversationQuesAnsInterface {
    session_id: MutableRefObject<string | null>,
    main_question_arr: any,
    setSection: Dispatch<SetStateAction<string>>,
    sectionString: string,
    timeLeft : number,
    consoleLog : (msg: string) => void,
    transitionMap:any, 
    startLines : any,
    instructionsArray: any
}

const ContextInfo = ({ context }: { context: string }) => {
    return (
        <div className="w-full overflow-y-auto bg-gray-50 rounded shadow-sm p-4  mx-auto">
            <div className="text-md font-semibold">Your Context</div>
            <div  > {context}</div>
        </div>
    )
}

const SpeakingCircleOrInfo = ({ current_state, context = "" }: { context: string, current_state: string }) => {
    if (current_state == "THINKING") {
        return <ContextInfo context={context} />
    }
    else {
        return <Speaking_Circle current_state={current_state} />
    }
}

export default function ConversationQuesAns({ session_id, main_question_arr, setSection, sectionString, timeLeft, consoleLog, transitionMap, startLines, instructionsArray }: conversationQuesAnsInterface) {
    const moduleId = "1234"
    // const [timeLeft, setTimeLeft] = useState(-10);

    const instructionsClickRef = useRef<number>(0);
    const last_request_id = useRef<number>(0);
    const [current_state, set_current_state] = useState<string>("");
    const [isThinking, setIsThinking] = useState(false);
    const timerIntervalId = useRef<NodeJS.Timeout|null>(null);
    const turn_timeout_id = useRef<NodeJS.Timeout|null>(null);
    const bargein_timeout_id = useRef<NodeJS.Timeout|null>(null);
    const silence_timeout_id = useRef<NodeJS.Timeout>();
    const conversationRef = useRef<any[]>([]);

    const mediaRecorderRef = useRef<MediaRecorder |null >(null);
    const recognizer = useRef<SpeechSDK.SpeechRecognizer |null>(null);
    const [microphone_state, set_microphone_state] = useState<boolean>(false);

    const azureSpeechSynthesisRef = useRef<AzureSpeechSynthesis | null>(null);

    const isbargein_enabled = useRef<boolean>(false);

    const questionNumberRef = useRef<number>(1);
    const stageIndexRef = useRef<number>(0);
    const numberOfTurns = useRef<number>(1);
    const maxInvalidAttempts = 3;
    const is_first_quest_Ref = useRef<boolean>(true);
    const isTestEnded = useRef<boolean>(false);

    const isbargein_started = useRef<boolean>(false);
    const total_audio_generated = useRef<number>(0);

    const has_handle_microphone_called = useRef(false);

    

    const [showReadInstructions, setShowReadInstructions] = useState(true);
    const [showExitConversation, setShowExitConversation] = useState(true);


    const allLogsArr = useRef<string[]>([]);
    const maxLogsLimit = 10;
    const max_retries_limit = {
        "conversational_response": 3,
    }

    const thinking_ended_speech_text = "You can start the conversation now";
    const isInstructionsTurn = useRef<boolean>(false);


    const { isOpen, onOpen , onOpenChange } = useDisclosure();

    const [isInstructionsVisible, setIsInstructionsVisible] = useState(false);



    const flowArr = useRef(["conversational.1.question.1", "conversational.1.question.2", "conversational.1.question.3", "conversational.1.question.4", "conversational.1.question.5", "conversational.1.question.6", "conversational.1.question.7", "conversational.1.question.8"])

    const last_request = useRef<any>(null);
    const last_recognizing = useRef<string>("");

    const audioPlayerQueue = useRef<string[]>([]);

    const recordingIntervalId = useRef();

    const recordingStartTime = useRef<number>();


    const configRef = useRef({
        "speaking_time": 30000,
        "thinking_time": 60000,
        "silence_threshold": 1000,
        "no_speech_threshold": 5000,
        "bargein_threshold": 5000,
    });

   
    // async function sendLogs(logBatch: string[]) {
    //     // const logBatch = [...allLogsArr.current];
    //     // allLogsArr.current = [];

    //     try {
    //         const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //             },
    //             body: JSON.stringify({ logs: logBatch, session_id: session_id.current, moduleId: moduleId }),
    //         });

    //         if (!response.ok) {
    //             throw new Error(`Failed to send logs: ${response.statusText}`);
    //         }

    //         // consoleLog('Logs sent to backend:' + logBatch);
    //         return await response.json();
    //     } catch (error: any) {
    //         consoleLog('Error sending logs to backend:' + JSON.stringify(error));
    //         return { success: false, message: error.message };
    //     }


    // }
    // const consoleLog = (msg: string) => {
    //     const timestampedLog = `[${new Date().toISOString()}] ${msg}`;
    //     // const timestampedLog = msg
    //     console.log(timestampedLog);
    //     allLogsArr.current.push(timestampedLog);

    //     if (allLogsArr.current.length > maxLogsLimit) {
    //         // save logs to backend 
    //         const logBatch = [...allLogsArr.current];
    //         allLogsArr.current = [];
    //         sendLogs(logBatch);

    //     }
    // }

    class AzureSpeechSynthesis {
        player: SpeechSDK.SpeakerAudioDestination | undefined;
        speechConfig: SpeechSDK.SpeechConfig | undefined;
        audioConfig: SpeechSDK.AudioConfig | undefined;
        speechSynthesizer: SpeechSDK.SpeechSynthesizer | undefined;
        handleResult: ((result: SpeechSDK.SpeechSynthesisResult) => any) | undefined;
        handleError: ((err: any) => void) | undefined;
        botSpeechTimeArr: number[] = [];
        botSpeechTime: number|null =0;
        audioPlayed: boolean = false;
        currentDuration: number =0 ;
        isSynthesisComplete: boolean = false;
        isSpeechPaused: boolean = false;
        constructor() {
            if (!process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY) {
                return;
            }
            this.player = new SpeechSDK.SpeakerAudioDestination();

            this.speechConfig = SpeechSDK.SpeechConfig.fromSubscription(process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY, 'eastus');

            this.speechConfig.speechSynthesisLanguage = "en-IN";
            this.speechConfig.speechSynthesisVoiceName = "en-IN-AnanyaNeural";

            this.audioConfig = SpeechSDK.AudioConfig.fromSpeakerOutput(this.player);

            this.speechSynthesizer = new SpeechSDK.SpeechSynthesizer(this.speechConfig, this.audioConfig);
            this.handleResult = this.onResult.bind(this);
            this.handleError = this.onError.bind(this);


            this.player.internalAudio.onwaiting = this.onAudioComplete.bind(this);
            // this.player.interalAudio.oncomplete = this.onAudioComplete.bind(this);

            this.player.internalAudio.onplaying = this.onStart.bind(this);

            // we can add this if needed
            this.botSpeechTimeArr = [];
            this.botSpeechTime = 0;

            this.audioPlayed = false;

            this.currentDuration = 0;

            this.isSynthesisComplete = false;
            this.isSpeechPaused = false;

        }

        async speakText(text: string) {

            try {
                consoleLog(`BOT - SPOKE2 - MSG - ${text}`);
                if(this.speechSynthesizer){
                await this.speechSynthesizer.speakTextAsync(text, this.handleResult, this.handleError);
                }
            }
            catch (err) {
                consoleLog(JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
            }
        }
        onStart() {
            if (isbargein_started.current == true) {
                this.stopSpeech.call(this);
            }

            setIsThinking(false);

            if (this.botSpeechTime == null && this.player) {
                this.botSpeechTime = this.player.internalAudio.currentTime;
            }
            if (this.player){
            this.botSpeechTime = this.player.internalAudio.currentTime;
        }

        if (this.player){
            consoleLog(`PLAYER - AUDIO STARTED - ${this.player.internalAudio.readyState}`);
        }
            this.audioPlayed = true;

            consoleLog(`Bot - speechLoadingEnd`);
            consoleLog(`Bot - startedSpeaking`);

        }
        onAudioComplete() {
            if (this.player && this.player.internalAudio.readyState != 2) return;
            // if (this.player.currentTime < this.botSpeechTime + this.currentDuration - 0.6) return;

            consoleLog("Audio completed");

            if (audioPlayerQueue.current.length > 0) {
                let firstElement: string | undefined = ""

                while (audioPlayerQueue.current.length > 0 && (audioPlayerQueue.current[0] == "true" || audioPlayerQueue.current[0] == "false")) {
                    firstElement = audioPlayerQueue.current.shift();
                }
                if (firstElement == "false") {
                    if (audioPlayerQueue.current.length > 0) {
                        const audioText = audioPlayerQueue.current.shift();
                        if (!audioText) {
                            return;
                        }
                        // playAudio(audioText, "" , true );
                        azureSpeechSynthesisRef.current?.speakText(audioText);
                    }
                    return;
                }

            }
            audioPlayerQueue.current = [];


            if (isTestEnded.current == true) {
                consoleLog("Test ended and audio completed");
                consoleLog("Realtime Conversation: Candidate ending Conversation smoothly on audio complete");
                setShowReadInstructions(false);
                if (recognizer.current){
                recognizer?.current?.stopContinuousRecognitionAsync();
                }
                set_microphone_state(false);
                pauseAudio();
                if (turn_timeout_id.current){
                clearTimeout(turn_timeout_id.current);
                }
                set_current_state("Test Ended");
                stopRecording();
            }
            else {

                // const thinking_timer = configRef.current['thinking_time'];
                // if (isInstructionsTurn.current == true) {

                //     isInstructionsTurn.current = false;
                //     turnChange_to_listening();
                //     setShowExitConversation(true);
                //     setShowReadInstructions(true);
                // }
                // else if (thinking_timer > 0 && numberOfTurns.current == 1 && stageIndexRef.current == 0) {
                //     turnChange_to_user_thinking(thinking_timer);
                // }
                // else {
                //     turnChange_to_listening();
                // }
                turnChange_to_listening();



                // if (thinking_timer == 0) {
                //     turnChange_to_listening();
                // }
                // else {
                //     turnChange_to_user_thinking(thinking_timer);
                // }

            }
            if(this.player){
            consoleLog(`PLAYER - AUDIO COMPLETE - ${this.player.internalAudio.readyState}`);
            }
            consoleLog(`Bot - finishedSpeaking`);

            this.botSpeechTime = null;
            this.botSpeechTimeArr = []
            this.isSynthesisComplete = false;
            this.audioPlayed = false;
            this.currentDuration = 0;

        }
        onRunning() {
            consoleLog("SYNTHESIS - RUNNING");
        }

        onComplete() {
            consoleLog("SYNTHESIS - COMPLETE");
        }
        stopSpeech() {
            if (this.player){
            this.player.pause();
            }
            consoleLog("Bot - stopSpeaking");

            this.isSpeechPaused = true;

            if(this.player){
            consoleLog(`System - {'prevTTSTime': ${this.player.internalAudio.currentTime}}`)
            }

            if (this.isSynthesisComplete) {
                consoleLog(`System - TimeUpdated`);
                this.isSynthesisComplete = false;

                if(this.player && this.botSpeechTime){
                this.player.internalAudio.currentTime = this.botSpeechTime + this.currentDuration;
                } 
                 }
            if (this.player){
            consoleLog(`System - {'currentTTSTime': ${this.player.internalAudio.currentTime}, "botSpeechTime": ${this.botSpeechTime}, "currentDuration": ${this.currentDuration}}`)
            }


        }
        onResult(result: SpeechSDK.SpeechSynthesisResult) {

            if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
                this.isSynthesisComplete = true;
                consoleLog("synthesis finished");
            } else if (result.reason === SpeechSDK.ResultReason.Canceled) {
                consoleLog("synthesis failed. Error detail: " + result.errorDetails);
            }

            if (result) {

                consoleLog(`Bot - speechSynthesis - {"audioToSpeak": ${JSON.stringify({ result })}}`);
                
                const curDuration = result.audioDuration / 10000000;
                total_audio_generated.current += curDuration;

                this.botSpeechTimeArr.push(curDuration);

                this.currentDuration = result.audioDuration / 10000000;

                if (this.botSpeechTime === null && this.player) {
                    this.botSpeechTime = this.player.internalAudio.currentTime;
                }


                if (isbargein_started.current == true) {
                    this.stopSpeech.call(this);
                    return result;
                }

                if (this.isSpeechPaused == true && this.player) {
                    this.player.resume();
                    this.isSpeechPaused = false;
                }


                return result.audioData;
            }
        }

        onError(err: any) {
            consoleLog(`ERROR: ${JSON.stringify(err)}`);
            if(this.speechSynthesizer){
            this.speechSynthesizer.close();
            }
        }
    }


    useEffect(() => {
        consoleLog("Current Section is Realtime Conversational")
        if (azureSpeechSynthesisRef.current == null) {
            azureSpeechSynthesisRef.current = new AzureSpeechSynthesis();
            if (has_handle_microphone_called.current == false) { handle_microphone(); has_handle_microphone_called.current = true; }
            // window.addEventListener('beforeunload', () => {
            //     const logBatch = [...allLogsArr.current];
            //     allLogsArr.current = []; sendLogs(logBatch);
            // });
        }
    }, [])
    useEffect(() => {
        consoleLog("Selected topics are: " + JSON.stringify(main_question_arr))
    }, [])



    async function sendAudioChunks(audioBlob: Blob) {
        const file_name = "realtime_1"
        const formData = new FormData();

        
        formData.append("file", audioBlob, file_name + '.webm');
        if (session_id.current != null){
        formData.append('session_id', session_id.current);
        }
        formData.append('file_name', file_name);
        formData.append('moduleId', moduleId);
        const max_retries = 3;
        let current_count = 0;
        while (current_count < max_retries) {
            current_count += 1;
            consoleLog("sending audio data retries count : " + current_count)
            try {
                const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_audio', {
                    // mode: 'no-cors',

                    method: 'POST',
                    body: formData,

                    // credentials: 'include',
                });

                if (response.ok) {
                    consoleLog('Audio uploaded successfully');
                    const resJson = await response.json();
                    consoleLog(JSON.stringify(resJson))
                    if (resJson.message.includes('Chunk processed')) {
                        current_count = 4;
                    }

                } else {
                    consoleLog('Failed to upload audio');
                }
            }
            catch {
                consoleLog("unable to save audio chunk")
            }
        }
    }


    const startRecording = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
                // audio_chunks.current.push(event.data);
                sendAudioChunks(event.data);
            }
        };

        mediaRecorderRef.current.onstop = () => {
            // sendAudioChunks();
        };
        mediaRecorderRef.current.start(5000);
        consoleLog("STARTED RECORDING");
        recordingStartTime.current = Date.now();
        consoleLog("recording started at " + recordingStartTime.current)
        // recordingIntervalId.current = setInterval(sendAudioChunks, 5000);
    };

    const stopRecording = () => {
        consoleLog("Asked to Stop Recording")
        clearInterval(recordingIntervalId.current);
        if (mediaRecorderRef.current){
        mediaRecorderRef.current.stop();
        }
    };



    useEffect(() => {
        if (recognizer.current != null) {
            recognizer.current.recognizing = (s, e) => {
                const temp = last_recognizing.current;
                last_recognizing.current = e.result.text;
                consoleLog(`Recognizing: ${e.result.text}`);
                clearTimeout(silence_timeout_id.current);
                if (current_state == "LISTENING") {
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'])

                }
                if (current_state == "SPEAKING" && isbargein_enabled.current == true) {
                    bargedIn(temp);
                }
            };
            recognizer.current.recognized = (s, e) => {
                if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
                    last_recognizing.current = "";
                    consoleLog(`Recognized: ${e.result.text}`);
                    if (current_state == "LISTENING") {
                        let length_of_arr = conversationRef.current.length;
                        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user") {
                            conversationRef.current.push({ "answer": "", "turn": "user" });
                            length_of_arr += 1;
                        }
                        conversationRef.current[length_of_arr - 1]["answer"] += (" " + e.result.text);
                    }

                    // Here you can send the recognized text to your chatbot's logic
                } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
                    consoleLog('No speech could be recognized.');
                }
            };

        }
    }, [current_state])


    function playAudio(question: string, partial_res: string = "", is_last = true) {
        if (isbargein_started.current == true) {
            audioPlayerQueue.current = [];
            return;
        }
        const text = partial_res + " " + question;
        if (audioPlayerQueue.current.length == 0) {
            azureSpeechSynthesisRef.current?.speakText(text);
        }
        else {
            audioPlayerQueue.current.push(text);
        }
        if (is_last == true) {
            audioPlayerQueue.current.push("true");
        }
        else {
            audioPlayerQueue.current.push("false");
        }


        let length_of_arr = conversationRef.current.length;
        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "assistant") {
            conversationRef.current.push({ "question": "", "turn": "assistant", "partial_res": "" });
        }
        length_of_arr += 1;
        if (is_last == true) {
            conversationRef.current[conversationRef.current.length - 1]["question"] += (question);
        }
        else {
            conversationRef.current[conversationRef.current.length - 1]["partial_res"] += (partial_res);
        }

    }
    function pauseAudio() {
        audioPlayerQueue.current = []
        azureSpeechSynthesisRef.current?.stopSpeech();
    }
    async function disable_bargein() {
        // last_response_remaining_time.current = 0;
        isbargein_enabled.current = false;
        isbargein_started.current = false;
        bargein_timeout_id.current = null;

    }
    function removeWordFromEnd(total_res: string, partial_res: string){
        if (total_res.endsWith(partial_res)) {
            return total_res.slice(0, -partial_res.length).trim(); // Remove the word and trim extra spaces
        }
        return total_res;
    }

    function bargedIn(text_to_remove : string) {
        consoleLog("****USER BARGED IN****");
        // clearTimeout(turn_timeout_id.current);
        if (bargein_timeout_id.current){
        clearTimeout(bargein_timeout_id.current);
        }

        // create_new_tts_object();

        questionNumberRef.current = last_request.current["questionNumberRef"];
        numberOfTurns.current = last_request.current["numberOfTurns"];
        stageIndexRef.current = last_request.current["stageIndexRef"]


        while (conversationRef.current.length > 0 && conversationRef.current[conversationRef.current.length - 1]["turn"] == "assistant") {
            conversationRef.current.pop();
        }
        conversationRef.current[conversationRef.current.length - 1]["answer"] = removeWordFromEnd(conversationRef.current[conversationRef.current.length - 1]["answer"], text_to_remove)

        isbargein_started.current = true;

        audioPlayerQueue.current = [];

        // pauseAudio();
        turnChange_to_listening();
        create_new_tts_object();
    }

    function noSpeechWarning() {
        isInstructionsTurn.current = true;
        const warningText = "You can speak now"
        azureSpeechSynthesisRef.current?.speakText(warningText);

    }

    const countEmptyResponses =()=>{
       
        const length_of_arr = conversationRef.current.length;
        let count =0;
        for (let i=length_of_arr-1;i>=0;i--){
            if (conversationRef.current[i]["turn"] == "user"  ){
                if (conversationRef.current[i]["answer"].trim()== ""){
                    count +=1;
                }
                else {
                    break;
                }
            }
        }
        console.log("countttttt", count);
        return count;
    }

    function turnChange_to_listening() {

        consoleLog("TURN : ****LISTENING****");

        console.log("conversation arr : ", conversationRef.current)

        const length_of_arr = conversationRef.current.length;
        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user") {
            conversationRef.current.push({ "answer": "", "turn": "user" });
        }


        set_current_state("LISTENING");
        setIsThinking(false);
        audioPlayerQueue.current = [];

        last_recognizing.current = "";

        

        isbargein_enabled.current = false;

        // turn_timeout_id.current = setTimeout(() => { disable_bargein(); turnChange_to_speaking(); }, speaking_timer);

        clearTimeout(silence_timeout_id.current);


        silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['no_speech_threshold'])
        // silence_timeout_id.current = setTimeout(noSpeechWarning, configRef.current['no_speech_threshold']);


        // setTimeLeft(() => (speaking_timer / 1000));
        if (timerIntervalId.current){
        clearInterval(timerIntervalId.current);
        }
        // timerIntervalId.current = setInterval(() => { setTimeLeft((a) => (a - 1)); }, 1000)


        // startRecording()
    }
    const turnChange_to_user_thinking = (timer: number) => {
        consoleLog("TURN : ****THINKING****");
        clearTimeout(silence_timeout_id.current);
        set_current_state("THINKING");
        if (turn_timeout_id.current){
        clearTimeout(turn_timeout_id.current);
        }
        turn_timeout_id.current = setTimeout(() => { isInstructionsTurn.current = true; azureSpeechSynthesisRef.current?.speakText(thinking_ended_speech_text); }, timer);

        // setTimeLeft(() => (timer / 1000))
        if (timerIntervalId.current){
        clearInterval(timerIntervalId.current);
        }
        // timerIntervalId.current = setInterval(() => { setTimeLeft((a) => (a - 1)) }, 1000);
    }
    async function turnChange_to_speaking(){
        isbargein_started.current = false;
        turnChange_to_speaking_helper();
    }
    async function turnChange_to_speaking_helper() {

        consoleLog("TURN : ****SPEAKING****");

        audioPlayerQueue.current = [];

        
        isTestEnded.current = false;

        // clearTimeout(turn_timeout_id.current);
        if (timerIntervalId.current){
        clearInterval(timerIntervalId.current);
        }
        clearTimeout(silence_timeout_id.current);

        

        set_current_state("SPEAKING");
        setIsThinking(true);

        if (is_first_quest_Ref.current == true) {
            isbargein_enabled.current = false;

            consoleLog("FIRST QUESTION");
            let firstSentence = startLines[main_question_arr[0]["sID"]]
            playAudio(firstSentence)
            is_first_quest_Ref.current = false;
        }
        else {
            // toast("Your turn has been ended", { autoClose: 2000 });

            const bargein_threshold = configRef.current['bargein_threshold']
            isbargein_enabled.current = true;
            bargein_timeout_id.current = setTimeout(disable_bargein, bargein_threshold);

            const length_of_arr = conversationRef.current.length;
            if (last_recognizing.current && last_recognizing.current != "") {
                conversationRef.current[length_of_arr - 1]["answer"] += (" " + last_recognizing.current);
            }
            const candidate_response = conversationRef.current[length_of_arr - 1]["answer"]
            const bot_question = conversationRef.current[length_of_arr - 2]["question"]

            const question_typeee = "main_question";
            
            // const current_stage = flowArr.current[stageIndexRef.current];
            const current_stage = 'conversational.' + questionNumberRef.current + '.question.' + stageIndexRef.current

            const section = "conversational.1";
            let is_last = "false";
            if (stageIndexRef.current == flowArr.current.length - 1) {
                is_last = "true";
            }
            const emptyCounts = countEmptyResponses();

            const inputData = {
                CandidateID: session_id.current,
                moduleID: moduleId,
                sID: main_question_arr[0]["sID"],
                section: section,
                question: bot_question,
                response: candidate_response,
                question_type: question_typeee,
                current_state: current_stage,
                is_last: is_last,
                turn: emptyCounts,
                test_form: "conversational", 
                request_id : 0
            };
            last_request.current = {
                "stageIndexRef": stageIndexRef.current,
                "questionNumberRef": questionNumberRef.current,
                "numberOfTurns": numberOfTurns.current
            };

            audioPlayerQueue.current = [];
            


            consoleLog("api request sent: " + JSON.stringify(inputData))
            consoleLog(`question Number : ${questionNumberRef.current}, stageIndexRef: ${stageIndexRef.current} `)
            let responseTemp = null;
            let retries_count = 0;
            while (retries_count < max_retries_limit["conversational_response"]) {
                try {
                    last_request_id.current += 1;
                    inputData["request_id"] = last_request_id.current;
                    responseTemp = await fetch('https://labs.shl.com/svar-next-gen-backend/run_pipeline/', {
                        method: 'POST',
                        body: JSON.stringify(inputData),
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    });
                    break;
                }
                catch {
                    consoleLog("unable to get api response retry count: " + retries_count);
                    retries_count += 1;
                }

            }

            if (responseTemp == null) {
                // Return to ERROR SCREEN
                // exit_interview();
                return;
            }
            // Change here
            const response = await responseTemp.json();
            // const response = {
            //     "output":"Dumy response output",
            //     "final_status" :"Dummy partial speech",
            //     "time_taken" : "" 
            // }

            consoleLog("api response is : " + JSON.stringify(response))

            if (isbargein_started.current == true) {
                consoleLog('IGNORING API RESPONSE BECAUSE OF BARGEIN')
                return;
            }
            if (last_request_id.current < Number(response["request_id"])){
                return;
            }

            let partial_response = ""

            let main_response = response["output"]

            if ((!main_response) || main_response == null || main_response == "null") {
                main_response = ""
            }

            if (response["final_status"] == "ended"){
                playAudio(main_response);
                isTestEnded.current = true ; 
            }
            else{

                playAudio(main_response);
                stageIndexRef.current += 1;
            }

            // if (response["final_status"] == "conclusive") {
            //     playAudio(main_response, "", true);
            //     isTestEnded.current = true;
            // }
            // else if (response["final_status"] == "valid") {
                

            //     if (stageIndexRef.current >= flowArr.current.length - 1) {

            //         playAudio("", "This concludes this section of the test. Thank you for your responses.", true);
            //         isTestEnded.current = true;
            //     }
                
            //     else {
            //         playAudio(response["output"], "", true);
            //         stageIndexRef.current += 1;
            //     }
            // }
            // else if (response["final_status"] == "invalid") {

            //     const main_response = response["output"]
            //     let partial_res = ""

            //     if ((!partial_res) || partial_res == null) {
            //         partial_res = ""
            //     }


            //     if (numberOfTurns.current < maxInvalidAttempts) {
            //         playAudio(main_response, "", true);
            //         numberOfTurns.current = numberOfTurns.current + 1;
            //     }
                
            //     else {
            //         playAudio(main_response, "", true);
            //         isTestEnded.current = true;
            //     }
            // }

        }
    }

    function create_new_tts_object() {
        pauseAudio();
        return; 
        
        azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
        // if (azureSpeechSynthesisRef.current?.player){
        // azureSpeechSynthesisRef.current.player = null;
        // }
        azureSpeechSynthesisRef.current = new AzureSpeechSynthesis()
    }

    function exit_interview() {
        consoleLog("EXITING INTERVIEW")
        pauseAudio();
        set_current_state(() => ("Test Ended"));
        recognizer.current?.stopContinuousRecognitionAsync();
        try {
            azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
        }
        catch {
            consoleLog("unable to close the azureSpeechSynthesisRef")
        }
        set_microphone_state(false);
        if (turn_timeout_id.current){
        clearTimeout(turn_timeout_id.current);
        }
        if(timerIntervalId.current){
        clearInterval(timerIntervalId.current);}
        clearTimeout(silence_timeout_id.current);
        // setTimeLeft(0);

        stopRecording();
    }

    function handle_microphone() {

        if (isTestEnded.current == true) {
            
            // setSection("FS_Main");
            setSection(transitionMap["QuesAnsConversational"])
            return;
        }

        if (microphone_state == false) {
            consoleLog("Interview started for sessionId : " + session_id.current)
            startRecording();
            if (recognizer.current == null) {
                if (!process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY){
                    return;
                }
                const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY, 'eastus');
                
                const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
                recognizer.current = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
            }

            recognizer.current.recognizing = (s, e) => {
                consoleLog(`Recognizing: ${e.result.text}`);
                const temp = last_recognizing.current;
                last_recognizing.current = e.result.text;
                clearTimeout(silence_timeout_id.current);

                if (current_state == "LISTENING") {
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'])
                }

                if (current_state == "SPEAKING" && isbargein_enabled.current == true) {
                    bargedIn(temp);
                }
            };

            recognizer.current.recognized = (s, e) => {
                if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
                    last_recognizing.current = ""
                    consoleLog(`Recognized: ${e.result.text}`);
                    if (current_state == "LISTENING") {

                        let length_of_arr = conversationRef.current.length;
                        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user") {
                            conversationRef.current.push({ "answer": "", "turn": "user" });
                            length_of_arr += 1;
                        }
                        conversationRef.current[length_of_arr]["answer"] += (" " + e.result.text);
                    }

                    // Here you can send the recognized text to your chatbot's logic
                } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
                    consoleLog('No speech could be recognized.');
                }
            };

            recognizer.current.startContinuousRecognitionAsync();
            set_microphone_state(true);
            turnChange_to_speaking();
            if (timerIntervalId.current){
            clearInterval(timerIntervalId.current);
            }
            if (turn_timeout_id.current){
            clearTimeout(turn_timeout_id.current);
            }
        }
        else {
            //    exit_interview();
            consoleLog("EXITING INTERVIEW")
            create_new_tts_object();
            isTestEnded.current = true;
            pauseAudio();
            setShowReadInstructions(false);
            if (recognizer.current){
            recognizer.current.stopContinuousRecognitionAsync();
            }
            azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
            set_microphone_state(false);
            if(turn_timeout_id.current){
            clearTimeout(turn_timeout_id.current);
            }
            if(timerIntervalId.current){
            clearInterval(timerIntervalId.current);
            }
            clearTimeout(silence_timeout_id.current);
            // setTimeLeft(0);
            set_current_state("Test Ended");
            stopRecording();
        }
    }


    const formatTime = (seconds: number) => {

        // if (seconds < 0 || current_state == "SPEAKING" || current_state == "Test Ended") {
        //     return ""
        // }
        // if (current_state != "THINKING") {
        //     return "";
        // }
        if(seconds < 0){
            seconds =0;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };
    // function countWords(sentence: string) {
    //     // Split the sentence into words based on spaces and filter out empty strings
    //     const words = sentence.trim().split(/\s+/);
    //     return words.length;
    // }

    useEffect(()=>{
        if(timeLeft<=0){
            consoleLog("Candidate exiting from Realtime Conversation Conversation Page ")
            consoleLog("Candidate exiting from Realtime Conversation Conversation Page by Assessment Time Up");
            exit_interview();
        // setSection("FS_Main");
        setSection(transitionMap["QuesAnsConversational"]);
    }
    },[timeLeft])

    const stateMappingFunction = () => {
        if (!current_state || current_state == "") {
            return "Waiting to Start..."
        }
        if (current_state == "SPEAKING" && isThinking == true){
            return "CUSTOMER THINKING"
        }
        else if (current_state == "SPEAKING") {
            return "CUSTOMER SPEAKING"
        }
        else if (current_state == "THINKING") {
            return "USER THINKING"
        }
        else if (current_state == "LISTENING") {
            return "USER SPEAKING"
        }
        return current_state
    }

    return (
        <main className="flex-grow flex  h-full flex-col justify-center items-center px-2 gap-2" onClick={() => { setIsInstructionsVisible(false); }}>
            <div className='w-full '>
                {/* <h2 className="text-2xl font-semibold  text-left ">{sectionString}</h2> */}
                <div className="w-full flex justify-between items-center p-2 relative">
                    {/* <div> */}
                    <span className="text-2xl font-semibold  text-left max-w-[40%] ">{sectionString}</span>

                    {/* <span className='text-center text-2xl text-black-500 m-2 font-semibold' >0{formatTime(0)}</span> */}
                    <span className="absolute left-1/2 transform -translate-x-1/2 text-center text-2xl text-black-500 m-2 font-semibold">0{formatTime(timeLeft)}</span>
                    <button
                    onClick={onOpen}
                        className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                    > Exit Test </button>
                </div>
                <hr className=' border-slate-600 border-1	'></hr>
            </div>
            <div className="ml-auto h-[5%]  z-10 max-w-[30%] ">
                {showReadInstructions && <div className=" flex-col items-end inline-flex ">
                    <div onClick={(e) => { e.preventDefault(); e.stopPropagation();
                    if(isInstructionsVisible == false){
                        instructionsClickRef.current +=1; 
                        consoleLog("Candidate clicked on Read Instructions " +instructionsClickRef.current );
                    }
                    
                     setIsInstructionsVisible((val) => { return (!val); });
                
                }} className=" flex items-center justify-center bg-green-300 hover:bg-green-500 cursor-pointer  p-2 rounded-lg">
                        <span className="  text-md text-wrap" > {isInstructionsVisible ? "Hide Instructions ▲" : "Read Instructions ▼"}</span>
                    </div>
                    {/* Info Tooltip Box */}
                    {isInstructionsVisible && <div onClick={(e) => { e.preventDefault(); }} className="   max-h-96 overflow-y-auto p-2 bg-gray-800 text-white text-sm rounded-lg  transition-opacity duration-300 shadow-lg">
                        {/* {main_question_arr[0]["candidate_description"]} */}
                        <ul className='list-disc pl-6'>
                                {instructionsArray[main_question_arr[0]["sID"]].map((instruction:any, index:number) => (

                                    <li key={index}>
                                        <p className='' >{instruction["title"]}</p>
                                        <ul className='list-disc pl-6 ' key={index}>
                                            {instruction["description"].map((item_description:any, new_index:number) => {
                                                return <li key={new_index} className='text-semibold' >{item_description}</li>

                                            })}
                                        </ul>
                                    </li>
                                ))}
                            </ul>
                    </div>}
                </div>
                }
            </div>

            <div className=" w-[100%] lg:w-[60%] h-full bg-white rounded-lg   flex flex-col justify-between items-center relative">
                {/* Info Icon */}



                {/* <div className="text-2xl font-bold mb-4  ">
                    {formatTime(timeLeft)}
                </div> */}

                <div className="text-lg font-bold text-gray-700 mb-4">
                    {/* {current_state || "Waiting to start..."} */}
                    {stateMappingFunction()}
                </div>


                <div className="flex flex-grow justify-center justify-between" >
                    {/* {current_state == "Test Ended" ? (<Success_Circle />) : <Speaking_Circle current_state={current_state} />} */}
                    {current_state == "Test Ended" ? (<Success_Circle />) : <SpeakingCircleOrInfo context={main_question_arr[0]["candidate_description"]} current_state={current_state} />}
                </div>
                <ToastContainer
                    position="top-center"
                    pauseOnHover
                    closeOnClick
                    draggable
                />

                {/* <Speaking_Circle current_state={current_state} /> */}

                <div className="flex-grow" ></div>

                {/* <div className="flex gap-4 mt-8"> */}

                {<button
                    onClick={() => {
                        if (microphone_state){
                            consoleLog("Candidate ending Conversation by CLICKING EXIT CONVERSATION");
                        }
                        else {
                            consoleLog( "Candidate exiting from Realtime Conversation Conversation Page by CLICKING NEXT");
                        }
                         handle_microphone();  }}
                    // onClick = {onOpen}
                    // disabled={isTestEnded.current}
                    className={`bg-gray-500 hover:bg-green-500  text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 mt-3 mb-4 `}
                >
                    {microphone_state ? "Exit Conversation" : "Next"}
                </button>}

                <>
                        <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
                            <ModalContent>
                                {(onClose) => (
                                    <>
                                        <ModalHeader className="flex flex-col gap-1">Exit Interview</ModalHeader>
                                        <ModalBody>
                                            <p>
                                                Are you sure you wants to exit the interview
                                            </p>
                                        </ModalBody>
                                        <ModalFooter>
                                            <Button color="danger" variant="light" onPress={onClose}>
                                                Close
                                            </Button>
                                            <Button color="primary" onPress={onClose} onClick={() => {
                                                
                                                consoleLog("Candidate exiting from Realtime Conversation Conversation Page ")
                                                consoleLog("Candidate exiting from Realtime Conversation Conversation Page by CLICKING EXIT INTERVIEW")
                                                exit_interview(); setSection("PostInterview"); }}  >
                                                Exit Interview
                                            </Button>
                                        </ModalFooter>
                                    </>
                                )}
                            </ModalContent>
                        </Modal>
                    </>

                {/* </div> */}


            </div>
        </main>
    )
}