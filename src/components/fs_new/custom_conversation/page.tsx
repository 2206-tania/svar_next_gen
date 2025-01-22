"use client"
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useRef, useState } from "react";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";
import Speaking_Circle from "../speaking_circle/page";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";
import Success_Circle from "../success_circle/page";

import 'react-toastify/dist/ReactToastify.css';
interface Custom_ConversationInterface {
    session_id: MutableRefObject<string | null>;
    setSection: Dispatch<SetStateAction<string>>;
    main_question_arr: any[];
    totalTimeLeft: number;
    consoleLog: (msg: string) => void;
    transitionMap:any;
}

export default function Custom_Conversation({ session_id, main_question_arr, setSection, totalTimeLeft, consoleLog, transitionMap }: Custom_ConversationInterface) {
    const moduleId = "1234";
    const [timeLeft, setTimeLeft] = useState(-10);
    const [current_state, set_current_state] = useState<string>("");
    const timerIntervalId = useRef<NodeJS.Timeout | null>(null);
    const turn_timeout_id = useRef<NodeJS.Timeout | null>(null);
    const bargein_timeout_id = useRef<NodeJS.Timeout | null>(null);
    const silence_timeout_id = useRef<NodeJS.Timeout | null>(null);
    const conversationRef = useRef<any[]>([]);

    const audio_chunks = useRef([]);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recognizer = useRef<SpeechSDK.SpeechRecognizer | null>(null);
    const [microphone_state, set_microphone_state] = useState<boolean>(false);

    const azureSpeechSynthesisRef = useRef<AzureSpeechSynthesis | null>(null);

    const isbargein_enabled = useRef<boolean>(false);

    const questionNumberRef = useRef<number>(1);
    const maxQuestionRef = useRef<number>(2);
    const stageIndexRef = useRef<number>(0);
    const numberOfTurns = useRef<number>(1);
    const max_turn_config: any = useRef({
        main_question: 3,
        followup_question: 2
    });
    const is_first_quest_Ref = useRef<boolean>(true);
    const isTestEnded = useRef<boolean>(false);

    const isbargein_started = useRef<boolean>(false);
    const total_audio_generated = useRef<number>(0);

    const has_handle_microphone_called = useRef(false);

    const isAudioAPI_Free = useRef<boolean>(true);

    const allLogsArr = useRef<string[]>([]);
    const maxLogsLimit = 10;
    const max_retries_limit = {
        "conversational_response": 3,
    }

    const thinking_ended_speech_text = "You can start speaking now.";
    const thinking_time_start_speech = " Your thinking time starts now. ";
    const isInstructionsTurn = useRef<boolean>(false);
    const [showExitConversation, setShowExitConversation] = useState(false);


    const { isOpen, onOpen, onOpenChange } = useDisclosure();


    const flowArr = useRef<{
        question_type: string;
        question: string;
    }[]>([
        { "question_type": "main", "question": "First free speech question" },
        { "question_type": "followup", "question": "follow up 1 for question 1" },
        { "question_type": "followup", "question": "follow up 2 for question 1" },
    ]);

    const last_request = useRef<any>(null);
    const last_response_remaining_time = useRef<number>(0);
    const last_recognizing = useRef<string>("");

    const audioPlayerQueue = useRef<string[]>([]);

    const recordingIntervalId = useRef();

    const recordingStartTime = useRef<number>();

    useEffect(() => {
        if (totalTimeLeft <= 0) {
            consoleLog("Candidate exiting from Dialogue Discovery Conversation Page ")
            consoleLog("Candidate exiting from Dialogue Discovery Page by Assessment Time Up");
            exit_interview();
            // setSection("RS");
            setSection(transitionMap("FS_Main"));
        }
    }, [totalTimeLeft])



    const configRef: any = useRef({
        "speaking_time": {
            "main": 600000,
            "followup": 600000,
        },
        "thinking_time": {
            "main": 45000,
            "followup": 0,
        },
        "silence_threshold": {
            "main": 3000,
            "followup": 3000
        },
        "no_speech_threshold": {
            "main": 5000,
            "followup": 5000,
        },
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
    //     } catch (error:any) {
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
        player: SpeechSDK.SpeakerAudioDestination;
        speechConfig: SpeechSDK.SpeechConfig | undefined;
        audioConfig: SpeechSDK.AudioConfig | undefined;
        speechSynthesizer: SpeechSDK.SpeechSynthesizer | undefined;
        handleResult: ((result: SpeechSDK.SpeechSynthesisResult) => any) | undefined;
        handleError: ((err: any) => void) | undefined;
        botSpeechTimeArr: number[] = [];
        botSpeechTime: number | null = 0;
        audioPlayed: boolean = false;
        currentDuration: number = 0;
        isSynthesisComplete: boolean = false;
        isSpeechPaused: boolean = false;
        constructor() {
            this.player = new SpeechSDK.SpeakerAudioDestination();

            if (!process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY) {
                return;
            }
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
                await this.speechSynthesizer?.speakTextAsync(text, this.handleResult, this.handleError);
            }
            catch (err) {
                consoleLog(JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
            }
        }
        onStart() {

            if (isbargein_started.current == true) {
                this.stopSpeech.call(this);
            }

            if (this.botSpeechTime == null) {
                this.botSpeechTime = this.player.internalAudio.currentTime;
            }

            this.botSpeechTime = this.player.internalAudio.currentTime;


            consoleLog(`PLAYER - AUDIO STARTED - ${this.player.internalAudio.readyState}`);
            this.audioPlayed = true;

            consoleLog(`Bot - speechLoadingEnd`);
            consoleLog(`Bot - startedSpeaking`);

        }
        onAudioComplete() {
            if (this.player.internalAudio.readyState != 2) return;
            // if (this.player.currentTime < this.botSpeechTime + this.currentDuration - 0.6) return;

            consoleLog("Audio completed")

            // audio_chunks.current = [];
            if (audioPlayerQueue.current.length > 0) {
                let firstElement: string | undefined = ""

                while (audioPlayerQueue.current.length > 0 && (audioPlayerQueue.current[0] == "true" || audioPlayerQueue.current[0] == "false")) {
                    firstElement = audioPlayerQueue.current.shift();
                }
                if (firstElement == "false") {
                    if (audioPlayerQueue.current.length > 0) {
                        const audioText = audioPlayerQueue.current.shift();
                        // playAudio(audioText, "" , true );
                        if (audioText) {
                            azureSpeechSynthesisRef.current?.speakText(audioText);
                        }
                    }
                    return;
                }

            }
            audioPlayerQueue.current = [];
            consoleLog(`PLAYER - AUDIO COMPLETE - ${this.player.internalAudio.readyState}`);
            consoleLog(`Bot - finishedSpeaking`);

            if (isTestEnded.current == true) {
                consoleLog("Test ended and audio completed")
                consoleLog("Dialogue Discovery: Candidate ending Conversation smoothly on audio complete");
                recognizer.current?.stopContinuousRecognitionAsync();
                set_microphone_state(false);
                pauseAudio();
                if (turn_timeout_id.current) {
                    clearTimeout(turn_timeout_id.current);
                }
                set_current_state("Test Ended");
                stopRecording();

            }
            else {

                // const thinking_timer = configRef.current['thinking_time'][flowArr.current[stageIndexRef.current]['question_type']];
                // if (isInstructionsTurn.current == true) {
                //     isInstructionsTurn.current = false;
                //     turnChange_to_listening();
                // }
                // else if (thinking_timer > 0 && numberOfTurns.current == 1) {
                //     turnChange_to_user_thinking(thinking_timer);
                // }
                // else {
                //     turnChange_to_listening();
                // }
                turnChange_to_listening();

            }

            this.botSpeechTime = null;
            this.botSpeechTimeArr = []
            this.isSynthesisComplete = false;
            this.audioPlayed = false;
            this.currentDuration = 0;



            // const thinking_timer = configRef.current['thinking_time'][flowArr.current[current_Question.current]['question_type']];

        }
        onRunning() {
            consoleLog("SYNTHESIS - RUNNING");
        }

        onComplete() {
            consoleLog("SYNTHESIS - COMPLETE");
        }
        stopSpeech() {

            this.player.pause();
            consoleLog("Bot - stopSpeaking");

            this.isSpeechPaused = true;

            consoleLog(`System - {'prevTTSTime': ${this.player.internalAudio.currentTime}}`)

            if (this.isSynthesisComplete) {
                consoleLog(`System - TimeUpdated`);
                this.isSynthesisComplete = false;

                // let currTime = this.botSpeechTime
                // consoleLog("player current time before speech stopped", this.player.internalAudio.currentTime);
                // for (let time in this.botSpeechTimeArr){
                //     currTime += time ;
                // }

                // this.player.internalAudio.currentTime = currTime - 0.1;
                if (this.botSpeechTime) {
                    this.player.internalAudio.currentTime = this.botSpeechTime + this.currentDuration;
                }
                // consoleLog("player current after speech stopped", this.player.internalAudio.currentTime);
                // this.player.internalAudio.currentTime = this.botSpeechTime + this.currentDuration - 0.1;
            }
            // this.player.internalAudio.currentTime = total_audio_generated.current ; 
            consoleLog(`System - {'currentTTSTime': ${this.player.internalAudio.currentTime}, "botSpeechTime": ${this.botSpeechTime}, "currentDuration": ${this.currentDuration}}`)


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

                if (this.botSpeechTime === null) {
                    this.botSpeechTime = this.player.internalAudio.currentTime;
                }


                if (isbargein_started.current == true) {
                    this.stopSpeech.call(this);
                    return result;
                }

                if (this.isSpeechPaused == true) {
                    this.player.resume();
                    this.isSpeechPaused = false;
                }


                return result.audioData;
            }
        }

        onError(err: any) {
            consoleLog(`ERROR: ${JSON.stringify(err)}`);
            this.speechSynthesizer?.close();
        }
    }


    useEffect(() => {
        consoleLog('Current Section is Dialogue Discovery')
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
        const file_name = "fs_1"
        const formData = new FormData();
        // const tempChunks = [...audio_chunks.current];

        // const audioBlob = new Blob(audio_chunks.current, { type: 'audio/wav' });
        // if (audio_chunks.current.length == 0) {
        //     return;
        // }
        // audio_chunks.current = [];

        formData.append("file", audioBlob, file_name + '.webm');
        if (session_id.current) {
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
                isAudioAPI_Free.current = false;
                const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_audio', {
                    // mode: 'no-cors',

                    method: 'POST',
                    body: formData,

                    // credentials: 'include',
                });

                isAudioAPI_Free.current = true;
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
                isAudioAPI_Free.current = true;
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
                sendAudioChunks(event.data)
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
        mediaRecorderRef.current?.stop();
    };



    useEffect(() => {
        if (recognizer.current != null) {
            recognizer.current.recognizing = (s, e) => {
                last_recognizing.current = e.result.text;
                consoleLog(`Recognizing: ${e.result.text}`);
                if (silence_timeout_id.current) {
                    clearTimeout(silence_timeout_id.current);
                }
                if (current_state == "LISTENING") {
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']])

                }
                if (current_state == "SPEAKING" && isbargein_enabled.current == true && last_response_remaining_time.current > 2000) {
                    bargedIn();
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
            // const temp_ques = question.split(thinking_time_start_speech)[0];
            const temp_ques = question;
            conversationRef.current[conversationRef.current.length - 1]["question"] += (temp_ques);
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
        last_response_remaining_time.current = 0;
        isbargein_enabled.current = false;
        isbargein_started.current = false;
        bargein_timeout_id.current = null;

    }

    function bargedIn() {
        consoleLog("****USER BARGED IN****");
        if (turn_timeout_id.current) {
            clearTimeout(turn_timeout_id.current);
        }
        if (bargein_timeout_id.current) {
            clearTimeout(bargein_timeout_id.current);
        }

        questionNumberRef.current = last_request.current["questionNumberRef"];
        numberOfTurns.current = last_request.current["numberOfTurns"];
        stageIndexRef.current = last_request.current["stageIndexRef"]


        while (conversationRef.current.length > 0 && conversationRef.current[conversationRef.current.length - 1]["turn"] == "assistant") {
            conversationRef.current.pop();
        }

        isbargein_started.current = true;

        audioPlayerQueue.current = [];

        // pauseAudio();
        turnChange_to_listening();
        create_new_tts_object();
    }

    function turnChange_to_listening() {
        consoleLog("TURN : ****LISTENING****");

        console.log("conversation arr : ", conversationRef.current)

        const length_of_arr = conversationRef.current.length;
        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user") {
            conversationRef.current.push({ "answer": "", "turn": "user" });
        }


        set_current_state("LISTENING");
        audioPlayerQueue.current = [];

        last_recognizing.current = "";

        let speaking_timer = configRef.current['speaking_time'][flowArr.current[stageIndexRef.current]['question_type']]

        if (last_response_remaining_time.current > 2000 && isbargein_started.current == true) {
            speaking_timer = last_response_remaining_time.current;
        }

        isbargein_enabled.current = false;

        turn_timeout_id.current = setTimeout(() => { disable_bargein(); turnChange_to_speaking(); }, speaking_timer);
        if (silence_timeout_id.current) {
            clearTimeout(silence_timeout_id.current);
        }
        silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['no_speech_threshold'][flowArr.current[stageIndexRef.current]['question_type']])

        setTimeLeft(() => (speaking_timer / 1000));
        if (timerIntervalId.current) {
            clearInterval(timerIntervalId.current);
        }
        timerIntervalId.current = setInterval(() => { setTimeLeft((a) => { last_response_remaining_time.current = (a - 1) * 1000; return (a - 1); }); }, 1000)

        create_new_tts_object();
        // startRecording()
    }
    const turnChange_to_user_thinking = (timer: number) => {
        consoleLog("TURN : ****THINKING****");
        if (silence_timeout_id.current) {
            clearTimeout(silence_timeout_id.current);
        }
        set_current_state("THINKING");
        if (turn_timeout_id.current) {
            clearTimeout(turn_timeout_id.current);
        }
        turn_timeout_id.current = setTimeout(() => { isInstructionsTurn.current = true; azureSpeechSynthesisRef.current?.speakText(thinking_ended_speech_text); setShowExitConversation(true); }, timer);
        // turn_timeout_id.current = setTimeout(() => {turnChange_to_listening(); }, timer);

        setTimeLeft(() => (timer / 1000));
        if (timerIntervalId.current) {
            clearInterval(timerIntervalId.current);
        }
        timerIntervalId.current = setInterval(() => { setTimeLeft((a) => { return a - 1; }) }, 1000);
    }
    async function turnChange_to_speaking() {
        isbargein_started.current = false;
        turnChange_to_speaking_helper();
    }
    async function turnChange_to_speaking_helper() {

        consoleLog("TURN : ****SPEAKING****");

        audioPlayerQueue.current = [];

        isTestEnded.current = false;
        if (turn_timeout_id.current) {
            clearTimeout(turn_timeout_id.current);
        }
        if (timerIntervalId.current) {
            clearInterval(timerIntervalId.current);
        }
        if (silence_timeout_id.current) {
            clearTimeout(silence_timeout_id.current);
        }



        if (stageIndexRef.current == flowArr.current.length && questionNumberRef.current == maxQuestionRef.current) {
            recognizer.current?.stopContinuousRecognitionAsync();
            set_microphone_state(false);
            pauseAudio();
            set_current_state("Test Ended");
            stopRecording();
            return;
        }


        set_current_state("SPEAKING")

        if (is_first_quest_Ref.current == true) {
            isbargein_enabled.current = false;


            playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], "Hello, my name is Emily, and I will be your examiner for this part of the test. Please make sure to follow the given instructions carefully throughout the test. " + "Now, I will ask you the first question.");
            // playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], "", true);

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

            let question_typeee = "main_question";
            if (stageIndexRef.current > 0) {
                question_typeee = "followup_question"
            }
            let current_stage = "freeSpeech.";
            if (question_typeee == "main_question") {
                current_stage = current_stage + questionNumberRef.current + ".question." + String(questionNumberRef.current)
            }
            else {
                current_stage = current_stage + questionNumberRef.current + ".followup." + String(stageIndexRef.current);
            }

            const section = "freeSpeech.1";
            let is_last = "false";
            if (stageIndexRef.current == flowArr.current.length - 1) {
                is_last = "true";
            }

            const inputData = {
                CandidateID: session_id.current,
                moduleID: moduleId,
                sID: main_question_arr[questionNumberRef.current - 1]["sID"],
                section: section,
                question: bot_question,
                response: candidate_response,
                question_type: question_typeee,
                current_state: current_stage,
                is_last: is_last,
                turn: numberOfTurns.current,
                test_form: "free_speech"
            };
            last_request.current = {
                "stageIndexRef": stageIndexRef.current,
                "questionNumberRef": questionNumberRef.current, "numberOfTurns": numberOfTurns.current
            };

            audioPlayerQueue.current = [];

            consoleLog("last_response_remaining_time" + last_response_remaining_time.current);
            if (last_response_remaining_time.current <= 2000) {
                playAudio("", "Alright, your time to speak is up.", false);
            }
            else if (question_typeee == "main_question" && last_response_remaining_time.current < 20000) {

                const partial_options = ['All right! Thank you for responding.', 'Okay, Thank you for reply.', "All right!! I appreciate your response", "All right!! your response is noted"];
                const randomIndex = Math.floor(Math.random() * 4);
                playAudio("", partial_options[randomIndex], false);

            }
            else if (question_typeee == "followup_question" && last_response_remaining_time.current < 13000) {
                const partial_options = ['All right! Thank you for responding.', 'Okay, Thank you for reply.', "All right!! I appreciate your response", "All right!! your response is noted"];
                const randomIndex = Math.floor(Math.random() * 4);
                playAudio("", partial_options[randomIndex], false);
            }
            // if (countWords(candidate_response) < 6) {

            //     playAudio("", "Please respond with some longer response", false);
            // }
            // else {
            //     audioPlayerQueue.current = [];
            //     playAudio("", "Thank you for your response.", false);
            // }


            consoleLog("api request sent: " + JSON.stringify(inputData))
            consoleLog(`question Number : ${questionNumberRef.current}, stageIndexRef: ${stageIndexRef.current} `)
            let responseTemp = null;
            let retries_count = 0;
            while (retries_count < max_retries_limit["conversational_response"]) {
                consoleLog("Api request count: " + retries_count)
                try {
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
            const response = await responseTemp.json();

            consoleLog("api response is : " + JSON.stringify(response))

            if (isbargein_started.current == true) {
                consoleLog('IGNORING API RESPONSE BECAUSE OF BARGEIN')
                return;
            }

            let partial_response = response["partial_speech"]
            let main_response = response["output"]
            if ((!partial_response) || partial_response == null || partial_response == "null") {
                partial_response = ""
            }
            if ((!main_response) || main_response == null || main_response == "null") {
                main_response = ""
            }



            if (response["final_status"] == "success") {
                // reset number of turns 
                // move to the next stage or move to the next question and reset the stage or end the test
                numberOfTurns.current = 1;

                if (main_response == "") {
                    response["is_last"] = "true"
                }
                if (response["is_last"] == "true" && questionNumberRef.current >= maxQuestionRef.current) {
                    // end the interview on audio end 

                    playAudio("", "This concludes this section of the test. Thank you for your responses.", true);
                    isTestEnded.current = true;
                }
                else if (response["is_last"] == "true") {
                    questionNumberRef.current += 1;
                    if (partial_response != "") {
                        playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], partial_response, true)
                    }
                    else {
                        playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], "Let's move on the next question.", true);
                    }
                    stageIndexRef.current = 0;
                }
                else {
                    playAudio(response["output"], partial_response, true);
                    stageIndexRef.current += 1;
                }
            }
            else {

                const main_response = response["output"]
                let partial_res = response["partial_speech"]
                const is_last = response["is_last"]
                const questionType = response["question_type"];
                const number_of_turns = response['turn']

                if ((!partial_res) || partial_res == null) {
                    partial_res = ""
                }

                if (number_of_turns < max_turn_config.current[questionType]) {
                    playAudio(main_response, partial_res, true);
                    numberOfTurns.current = number_of_turns + 1;
                }
                else {
                    numberOfTurns.current = 1;
                    // for last followup or question_type == main question
                    if (is_last == "true" || is_last == true || stageIndexRef.current == 0) {
                        questionNumberRef.current += 1;
                        stageIndexRef.current = 0;
                        if (questionNumberRef.current > maxQuestionRef.current) {
                            playAudio("", "This concludes this section of the test. Thank you for your responses.", true);
                            isTestEnded.current = true;
                        }
                        else {
                            playAudio(main_question_arr[questionNumberRef.current - 1]["text"], partial_res, true);
                        }
                    }
                    else {
                        playAudio(main_response, partial_res, true);
                        stageIndexRef.current += 1;
                    }
                }
            }

        }
    }

    function create_new_tts_object() {
        pauseAudio();
        azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
        // azureSpeechSynthesisRef.current.player = null;
        azureSpeechSynthesisRef.current = new AzureSpeechSynthesis()
    }

    function exit_interview() {
        consoleLog("EXITING INTERVIEW")
        pauseAudio();
        set_current_state(() => ("Test Ended"));
        recognizer.current?.stopContinuousRecognitionAsync();
        azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
        set_microphone_state(false);
        if (turn_timeout_id.current) {
            clearTimeout(turn_timeout_id.current);
        }
        if (timerIntervalId.current) {
            clearInterval(timerIntervalId.current);
        }
        if (silence_timeout_id.current) {
            clearTimeout(silence_timeout_id.current);
        }
        setTimeLeft(0);

        stopRecording();


    }

    function handle_microphone() {

        if (isTestEnded.current == true) {
            // setSection("RS");
            setSection(transitionMap["FS_Main"])
            return;
        }

        if (microphone_state == false) {
            consoleLog("Interview started for sessionId : " + session_id.current)
            startRecording();
            if (recognizer.current == null) {
                if (!process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY) {
                    return;
                }
                // if (process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY){
                const speechConfig = SpeechSDK.SpeechConfig.fromSubscription(process.env.NEXT_PUBLIC_AZURE_TTS_API_KEY, 'eastus');
                // }
                // else{
                //     return;
                // }
                const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
                recognizer.current = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
            }

            recognizer.current.recognizing = (s, e) => {
                consoleLog(`Recognizing: ${e.result.text}`);
                if (silence_timeout_id.current) {
                    clearTimeout(silence_timeout_id.current);
                }

                if (current_state == "LISTENING") {
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']])
                }

                if (current_state == "SPEAKING" && isbargein_enabled.current == true && last_response_remaining_time.current > 2000) {
                    bargedIn();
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
            if (timerIntervalId.current) {
                clearInterval(timerIntervalId.current);
            }
            // clearTimeout(turn_timeout_id.current);
        }
        else {
            //    exit_interview();
            consoleLog("EXITING INTERVIEW")
            create_new_tts_object();
            isTestEnded.current = true;
            pauseAudio();
            recognizer.current?.stopContinuousRecognitionAsync();
            azureSpeechSynthesisRef.current?.speechSynthesizer?.close();
            set_microphone_state(false);
            if (turn_timeout_id.current) {
                clearTimeout(turn_timeout_id.current);
            }
            if (timerIntervalId.current) {
                clearInterval(timerIntervalId.current);
            }
            if (silence_timeout_id.current) {
                clearTimeout(silence_timeout_id.current);
            }
            setTimeLeft(0);
            set_current_state("Test Ended");
            stopRecording();
        }
    }


    const formatTime = (seconds: number) => {
        if (seconds < 0 || current_state == "SPEAKING" || current_state == "Test Ended") {
            return ""
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const formatTotalTime = (seconds: number) => {
        if (seconds < 0) {
            seconds = 0;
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

    const stateMappingFunction = () => {
        if (!current_state || current_state == "") {
            return "Waiting to Start..."
        }
        if (current_state == "SPEAKING") {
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
        <main className="flex-grow flex h-full flex-col justify-center items-center px-2 gap-2">
            <div className='w-full '>
                {/* <h2 className="text-2xl font-semibold  text-left ">{sectionString}</h2> */}
                <div className="w-full flex justify-between items-center p-2 relative">
                    {/* <div> */}
                    <span className="text-2xl font-semibold  text-left max-w-[40%] ">Section B: Dialogue Discovery</span>

                    {/* <span className='text-center text-2xl text-black-500 m-2 font-semibold' >0{formatTime(0)}</span> */}
                    <span className="absolute left-1/2 transform -translate-x-1/2 text-center text-2xl text-black-500 m-2 font-semibold">0{formatTotalTime(totalTimeLeft)}</span>
                    <button
                        onClick={onOpen}
                        className={`bg-orange-400 hover:bg-green-500  text-white font-semibold py-1 px-4 rounded-lg shadow-sm transition duration-300 ease-in-out transform hover:scale-105 `}
                    > Exit Test </button>
                </div>
                <hr className=' border-slate-600 border-1	'></hr>
            </div>
            <div className=" w-[100%] lg:w-[60%] h-full bg-white rounded-lg flex flex-col justify-between items-center">
                {/* <div className="text-2xl font-bold mb-4 h-[5%]  ">
                    {formatTime(timeLeft)}
                </div> */}

                <div className="text-lg font-bold text-gray-700 mb-4">
                    {stateMappingFunction()}
                </div>

                {/* <ToastContainer
                    position="top-center"
                    pauseOnHover
                    closeOnClick
                    draggable
                /> */}
                <div >
                    {current_state == "Test Ended" ? (<Success_Circle />) : <Speaking_Circle current_state={current_state} />}
                </div>

                {/* <Speaking_Circle current_state={current_state} /> */}



                <div className="flex  mt-8">
                    {<button
                        onClick={() => {
                            consoleLog("Clicked on exit interview button");
                            if (microphone_state) {
                                consoleLog("Dialogue Discovery: Candidate ending Conversation by CLICKING EXIT CONVERSATION");
                            }
                            else {
                                consoleLog("Dialogue Discovery: Candidate exiting from Realtime Conversation Conversation Page ");
                                consoleLog("Dialogue Discovery: Candidate exiting from Realtime Conversation Conversation Page by CLICKING NEXT");
                            } 
                            handle_microphone();
                        }}
                        // onClick = {onOpen}
                        // disabled={isTestEnded.current}

                        className="px-6 py-2 text-white rounded-lg bg-gray-500 hover:bg-green-500 transition-colors mb-4"
                    >
                        {microphone_state ? "Exit Conversation" : "Next"}
                    </button>}



                </div>


            </div>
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
                                    consoleLog("Candidate exiting from Dialogue Discovery Conversation Page ")

                                    consoleLog("Candidate exiting from Dialogue Discovery Conversation Page by CLICKING EXIT INTERVIEW")
                                    exit_interview(); setSection("PostInterview");
                                }}  >
                                    Exit Interview
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </main>
    )
}