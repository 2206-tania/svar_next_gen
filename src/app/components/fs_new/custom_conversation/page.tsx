import { memo, useEffect, useRef, useState } from "react";
import * as SpeechSDK from "microsoft-cognitiveservices-speech-sdk";
import Speaking_Circle from "../speaking_circle/page";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, useDisclosure } from "@nextui-org/react";
import { Checkbox } from "@nextui-org/react";
import Success_Circle from "../success_circle/page";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';


export default (function Custom_Conversation({ section, setSection, session_id, main_question_arr }: { section: any, setSection: any, session_id: any, main_question_arr: any }) {
    const moduleId = "1234"
    const [timeLeft, setTimeLeft] = useState(-10);
    const [current_state, set_current_state] = useState<string>("");
    const timerIntervalId = useRef<any>();
    const turn_timeout_id = useRef<any>(null);
    const bargein_timeout_id = useRef<any>(null);
    const silence_timeout_id = useRef<any>(null);
    const conversationRef = useRef<any[]>([]);

    const audio_chunks = useRef<any>([]);
    const mediaRecorderRef = useRef<any>(null);
    const recognizer = useRef<any>(null);
    const [microphone_state, set_microphone_state] = useState<boolean>(false);

    const isbargein_enabled = useRef<boolean>(false);

    const questionNumberRef = useRef<number>(1);
    const maxQuestionRef = useRef<number>(1);
    const stageIndexRef = useRef<number>(0);
    const numberOfTurns = useRef<number>(1);
    const max_turn_config = useRef<any>({ "main_question": 3, "followup_question": 2 });
    const is_first_quest_Ref = useRef<boolean>(true);
    const isTestEnded = useRef<boolean>(false);

    const isbargein_started = useRef<boolean>(false);
    const total_audio_generated = useRef<number>(0);

    const has_handle_microphone_called = useRef<any>(false);

    const response_number = useRef<number>(1);

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const flowArr = useRef<any>([
        { "question_type": "main", "question": "First free speech question", "audio_path": "./FS/fs_Q1_main.mp3" },
        { "question_type": "followup", "question": "follow up 1 for question 1", "audio_path": "./FS/fs_Q1_F1.mp3" },
        { "question_type": "followup", "question": "follow up 2 for question 1", "audio_path": "./FS/fs_Q1_F2.mp3" },
    ]);

    const last_request = useRef<any>(null);
    const last_response_remaining_time = useRef<number>(0);
    const last_recognizing = useRef<string>("");

    const audioPlayerQueue = useRef<string[]>([]);

    class AzureSpeechSynthesis {
        constructor() {
            this.player = new SpeechSDK.SpeakerAudioDestination();

            this.speechConfig = SpeechSDK.SpeechConfig.fromSubscription('7e426ca26a2148978a53422986addaef', 'eastus');
            this.speechConfig.speechSynthesisLanguage = "en-IN";
            this.speechConfig.speechSynthesisVoiceName = "en-IN-NeerjaNeural";

            this.audioConfig = SpeechSDK.AudioConfig.fromSpeakerOutput(this.player);

            this.speechSynthesizer = new SpeechSDK.SpeechSynthesizer(this.speechConfig, this.audioConfig);
            this.handleResult = this.onResult.bind(this);
            this.handleError = this.onError.bind(this);


            this.player.internalAudio.onwaiting = this.onAudioComplete.bind(this);
            this.player.internalAudio.onComplete = () => {
                console.log("audio completed");
            }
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
                console.log(`BOT - SPOKE2 - MSG - ${text}`);
                await this.speechSynthesizer.speakTextAsync(text, this.handleResult, this.handleError);
            }
            catch (err) {
                console.error(err);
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


            console.log(`PLAYER - AUDIO STARTED - ${this.player.internalAudio.readyState}`);
            console.log("player current time , ", this.player.internalAudio.currentTime);
            this.audioPlayed = true;

            console.log(`Bot - speechLoadingEnd`);
            console.log(`Bot - startedSpeaking`);

        }
        onAudioComplete() {

            if (this.player.internalAudio.readyState != 2) return;
            // if (this.player.currentTime < this.botSpeechTime + this.currentDuration - 0.6) return;

            console.log("audio player queue on audio complete", audioPlayerQueue.current);
            audio_chunks.current = [];
            if (audioPlayerQueue.current.length > 0) {
                let firstElement = ""

                while (audioPlayerQueue.current.length > 0 && (audioPlayerQueue.current[0] == "true" || audioPlayerQueue.current[0] == "false")) {
                    firstElement = audioPlayerQueue.current.shift();
                }
                if (firstElement == "false") {
                    if (audioPlayerQueue.current.length > 0) {
                        const audioText = audioPlayerQueue.current.shift();
                        // playAudio(audioText, "" , true );
                        azureSpeechSynthesisRef.current?.speakText(audioText);
                    }
                    return;
                }

            }
            audioPlayerQueue.current = [];


            if (isTestEnded.current == true) {
                recognizer.current.stopContinuousRecognitionAsync();
                set_microphone_state(false);
                pauseAudio();
                clearTimeout(turn_timeout_id.current);
                set_current_state("Test Ended");
                stopRecording();



            }
            else {

                const thinking_timer = configRef.current['thinking_time'][flowArr.current[stageIndexRef.current]['question_type']];
                if (thinking_timer == 0) {
                    turnChange_to_listening();
                }
                else {
                    turnChange_to_user_thinking(thinking_timer);
                }

            }

            console.log(`PLAYER - AUDIO COMPLETE - ${this.player.internalAudio.readyState}`);
            console.log(`Bot - finishedSpeaking`);

            this.botSpeechTime = null;
            this.botSpeechTimeArr = []
            this.isSynthesisComplete = false;
            this.audioPlayed = false;
            this.currentDuration = 0;



            // const thinking_timer = configRef.current['thinking_time'][flowArr.current[current_Question.current]['question_type']];

        }
        onRunning() {
            console.log("SYNTHESIS - RUNNING");
        }

        onComplete() {
            console.log("SYNTHESIS - COMPLETE");
        }
        stopSpeech() {

            this.player.pause();
            console.log("Bot - stopSpeaking");
            console.log("this ")

            this.isSpeechPaused = true;

            console.log(`System - {'prevTTSTime': ${this.player.internalAudio.currentTime}}`)


            if (this.isSynthesisComplete) {
                console.log(`System - TimeUpdated`);
                this.isSynthesisComplete = false;

                // let currTime = this.botSpeechTime
                // console.log("player current time before speech stopped", this.player.internalAudio.currentTime);
                // for (let time in this.botSpeechTimeArr){
                //     currTime += time ;
                // }

                // this.player.internalAudio.currentTime = currTime - 0.1;
                this.player.internalAudio.currentTime = this.botSpeechTime + this.currentDuration;
                // console.log("player current after speech stopped", this.player.internalAudio.currentTime);
                // this.player.internalAudio.currentTime = this.botSpeechTime + this.currentDuration - 0.1;
            }
            // this.player.internalAudio.currentTime = total_audio_generated.current ; 
            console.log(`System - {'currentTTSTime': ${this.player.internalAudio.currentTime}, "botSpeechTime": ${this.botSpeechTime}, "currentDuration": ${this.currentDuration}}`)


        }
        onResult(result) {

            if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
                this.isSynthesisComplete = true;
                console.log("synthesis finished");
            } else if (result.reason === SpeechSDK.ResultReason.Canceled) {
                console.log("synthesis failed. Error detail: " + result.errorDetails);
            }

            if (result) {


                // turnMessage = "";
                // isEmptySpeech = true;



                console.log(`Bot - speechSynthesis - {"audioToSpeak": ${JSON.stringify({ result })}}`);

                let curDuration = result.privAudioDuration / 10000000;
                total_audio_generated.current += curDuration;

                this.botSpeechTimeArr.push(curDuration);

                this.currentDuration = result.privAudioDuration / 10000000;

                if (this.botSpeechTime === null) {
                    this.botSpeechTime = this.player.internalAudio.currentTime;
                }

                // let duration = 2000;

                // if (result.privAudioDuration) {
                //     duration = result.privAudioDuration / 10000;
                // }

                // if (isBargeIn) {
                //     this.stopSpeech.call(this);
                //     return result;
                // }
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

        onError(err) {
            console.log(`ERROR: ${err}`);
            this.speechSynthesizer.close();
        }
    }

    const azureSpeechSynthesisRef = useRef<AzureSpeechSynthesis | null>(null)
    useEffect(() => {
        azureSpeechSynthesisRef.current = new AzureSpeechSynthesis();
    }, [])



    const configRef = useRef<any>({
        "speaking_time": {
            "main": 30000,
            "followup": 30000,
        },
        "thinking_time": {
            "main": 0,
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




    async function sendAudioToServer(audioBlob: any , file_name:string ) {
        const formData = new FormData();



        formData.append('file', audioBlob);
        formData.append('session_id', session_id.current);
        formData.append('file_name', file_name)
        formData.append('moduleId', moduleId )


        const response = await fetch('http://192.168.48.218:2501/api', {
            mode: 'no-cors',

            method: 'POST',
            body: formData,

            credentials: 'include',
        });


        if (response.ok) {
            console.log('Audio uploaded successfully');
        } else {
            console.log('Failed to upload audio');
        }
    }
    const startRecording = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event: any) => {
            audio_chunks.current.push(event.data);
        };

        mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audio_chunks.current, { type: 'audio/wav' });
            // const audioFile = new File([audioBlob], 'recorded_audio.wav', { type: 'audio/wav' });
            sendAudioToServer(audioBlob ,"fs_total");
        };
        mediaRecorderRef.current.start(200);
    };

    const stopRecording = () => {
        console.log("Asked to Stop Recording")
        mediaRecorderRef.current.stop();
    };



    useEffect(() => {
        if (recognizer.current != null) {
            recognizer.current.recognizing = (s: any, e: any) => {
                last_recognizing.current = e.result.text;
                console.log(`Recognizing: ${e.result.text}`);
                clearTimeout(silence_timeout_id.current);
                if (current_state == "LISTENING") {
                    console.log("silence thresholddd", configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']])
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']])

                }
                if (current_state == "SPEAKING" && isbargein_enabled.current == true && last_response_remaining_time.current > 2000) {
                    bargedIn();
                }
            };
            recognizer.current.recognized = (s: any, e: any) => {
                if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
                    last_recognizing.current = "";
                    if (current_state == "LISTENING") {
                        let length_of_arr = conversationRef.current.length;
                        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user" ) {
                            conversationRef.current.push({ "answer": "", "turn": "user" });
                            length_of_arr += 1;
                        }
                        conversationRef.current[length_of_arr - 1]["answer"] += (" " + e.result.text);
                    }

                    // Here you can send the recognized text to your chatbot's logic
                } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
                    console.log('No speech could be recognized.');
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
        console.log("current remaining array is  :", audioPlayerQueue.current, "current response is: ", partial_res + " " + question );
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


        console.log("partial speech is : ", partial_res, "main question is : ", question)
        
        let length_of_arr = conversationRef.current.length ; 
        if (length_of_arr == 0 || conversationRef.current[length_of_arr -1]["turn"] != "assistant"  ){
            conversationRef.current.push({ "question": "", "turn": "assistant", "partial_res": "" });
        }
        length_of_arr += 1; 
        if (is_last == true ){
            conversationRef.current[conversationRef.current.length-1]["question"] += (question );
        }
        else {
            conversationRef.current[conversationRef.current.length-1]["partial_res"] += (partial_res  );
        }

    }
    function pauseAudio() {
        console.log("tried to pause audio ");
        audioPlayerQueue.current = []
        azureSpeechSynthesisRef.current?.stopSpeech();
    }
    async function disable_bargein() {
        console.log("Bargein disabled", last_response_remaining_time.current);
        // if (last_response_remaining_time.current  > 0){
        // toast("Your turn has been ended", { autoClose: 2000 }); 
        // }
        last_response_remaining_time.current = 0;
        isbargein_enabled.current = false;
        isbargein_started.current = false;
        bargein_timeout_id.current = null;

        const audioBlob = new Blob(audio_chunks.current, { type: 'audio/wav' });
        // const audioFile = new File([audioBlob], 'recorded_audio.wav', { type: 'audio/wav' });

        await sendAudioToServer(audioBlob,"fs_"+ response_number.current );
        audio_chunks.current = [];
        response_number.current += 1;

        // stopRecording()
    }

    function bargedIn() {
        console.log("user bargedin ");
        clearTimeout(turn_timeout_id.current);
        clearTimeout(bargein_timeout_id.current);

        // create_new_tts_object();

        questionNumberRef.current = last_request.current["questionNumberRef"];
        numberOfTurns.current = last_request.current["numberOfTurns"];
        stageIndexRef.current = last_request.current["stageIndexRef"]


        while (conversationRef.current.length > 0 && conversationRef.current[conversationRef.current.length - 1]["turn"] == "assistant") {
            conversationRef.current.pop();
        }

        isbargein_started.current = true;

        audioPlayerQueue.current = [];

        pauseAudio();
        // pauseAudio();
        turnChange_to_listening();
    }

    function turnChange_to_listening() {

        let length_of_arr = conversationRef.current.length;
        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user" ) {
            conversationRef.current.push({ "answer": "", "turn": "user" });
        }

        console.log("TURN : LISTENING");
        set_current_state("LISTENING");
        audioPlayerQueue.current = [];

        last_recognizing.current = "";

        let speaking_timer = configRef.current['speaking_time'][flowArr.current[stageIndexRef.current]['question_type']]

        if (last_response_remaining_time.current > 2000 && isbargein_started.current == true) {
            speaking_timer = last_response_remaining_time.current;
        }

        isbargein_enabled.current = false;

        turn_timeout_id.current = setTimeout(() => { disable_bargein(); turnChange_to_speaking(); }, speaking_timer);

        clearTimeout(silence_timeout_id.current);
        silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['no_speech_threshold'][flowArr.current[stageIndexRef.current]['question_type']])

        setTimeLeft(() => (speaking_timer / 1000));
        clearInterval(timerIntervalId.current);
        timerIntervalId.current = setInterval(() => { setTimeLeft((a) => (a - 1)); }, 1000)


        // startRecording()
    }
    const turnChange_to_user_thinking = (timer: number) => {
        console.log("TURN : USER THINKING");
        clearTimeout(silence_timeout_id.current);
        set_current_state("User Thinking");
        clearTimeout(turn_timeout_id.current);
        turn_timeout_id.current = setTimeout(turnChange_to_listening, timer);

        setTimeLeft(() => (timer / 1000))
        clearInterval(timerIntervalId.current);
        timerIntervalId.current = setInterval(() => { setTimeLeft((a) => (a - 1)) }, 1000);
    }
    async function turnChange_to_speaking() {

        console.log("TURN : SPEAKING");

        audioPlayerQueue.current = [];

        isbargein_started.current = false;

        clearTimeout(turn_timeout_id.current);
        clearInterval(timerIntervalId.current);
        clearTimeout(silence_timeout_id.current);

        setTimeLeft((a) => { last_response_remaining_time.current = a * 1000; return a; });
        // setTimeLeft(-1);
        console.log(conversationRef.current);

        // current_Question.current += 1;

        if (stageIndexRef.current == flowArr.current.length && questionNumberRef.current == maxQuestionRef.current) {
            recognizer.current.stopContinuousRecognitionAsync();
            set_microphone_state(false);
            pauseAudio();
            clearTimeout(turn_timeout_id.current);
            set_current_state("Test Ended");
            stopRecording();
            return;
        }

        console.log("bargein enabled")

        set_current_state("SPEAKING")

        if (is_first_quest_Ref.current == true) {
            isbargein_enabled.current = false;

            console.log("first question");
            // playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], "Hi my name is Emily, lets start with free speech part one, can you please tell me");
            playAudio(main_question_arr[questionNumberRef.current - 1]["question_text"], "", true);

            is_first_quest_Ref.current = false;
        }
        else {
            toast("Your turn has been ended", { autoClose: 2000 });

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
            let current_stage = "freeSpeech."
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
                CandidateID: "42003",
                moduleID: moduleId,
                sID: main_question_arr[questionNumberRef.current - 1]["sID"],
                section: section,
                question: bot_question,
                response: candidate_response,
                question_type: question_typeee,
                current_state: current_stage,
                is_last: is_last,
                turn: numberOfTurns.current
            };
            last_request.current = {
                "stageIndexRef": stageIndexRef.current,
                "questionNumberRef": questionNumberRef.current, "numberOfTurns": numberOfTurns.current
            };

            console.log("request sentttt");

            if (countWords(candidate_response) < 6) {
                audioPlayerQueue.current = [];
                playAudio("", "Please respond with some longer response", false);
            }
            else {
                audioPlayerQueue.current = [];
                playAudio("", "Thank you for your response.", false);
            }



            const responseTemp = await fetch('http://192.168.48.218:2502/run_pipeline/', {
                method: 'POST',
                body: JSON.stringify(inputData),
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            console.log("got responseeee")





            let response = await responseTemp.json();

            console.log("api response is : ", response)


            if (isbargein_started.current == true) {
                console.log('returned after getting api response because of barge in', isbargein_started.current)
                return;
            }



            let partial_response = response["partial_speech"]
            const main_response = response["output"]
            if ((!partial_response) || partial_response == null){
                partial_response = ""
            }

            if (response["final_status"] == "success") {
                console.log("final status success");
                // reset number of turns 
                // move to the next stage or move to the next question and reset the stage or end the test
                numberOfTurns.current = 1;

                if (main_response == "") {
                    response["is_last"] = "true"
                }
                if (response["is_last"] == "true" && questionNumberRef.current >= maxQuestionRef.current) {
                    // end the interview on audio end 

                    playAudio("", partial_response + "Thank you for your time, your test has been completed.", true);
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
                console.log("final status failure ", max_turn_config.current[response["question_type"]])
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
                    if (is_last == "true" || is_last == true || stageIndexRef.current == 0  ) {
                        questionNumberRef.current += 1;
                        stageIndexRef.current = 0;
                        if (questionNumberRef.current > maxQuestionRef.current) {
                            playAudio("", "Thanks for your time, your test has been completed.", true);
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
        azureSpeechSynthesisRef.current?.speechSynthesizer.close();
        azureSpeechSynthesisRef.current = new AzureSpeechSynthesis()
    }

    function exit_interview() {
        pauseAudio();
        set_current_state(() => ("Test Ended"));
        recognizer.current.stopContinuousRecognitionAsync();
        azureSpeechSynthesisRef.current?.speechSynthesizer.close();
        set_microphone_state(false);
        clearTimeout(turn_timeout_id.current);
        clearInterval(timerIntervalId.current);
        clearTimeout(silence_timeout_id.current);
        setTimeLeft(0);

        stopRecording();
    }

    function handle_microphone() {
        console.log("microphone state is : ", microphone_state)
        if (microphone_state == false) {
            if (recognizer.current == null) {
                const speechConfig = SpeechSDK.SpeechConfig.fromSubscription('7e426ca26a2148978a53422986addaef', 'eastus');
                const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
                recognizer.current = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
            }

            recognizer.current.recognizing = (s: any, e: any) => {
                console.log(`Recognizing: ${e.result.text}`);

                clearTimeout(silence_timeout_id.current);

                if (current_state == "LISTENING") {
                    console.log("went into listening threshold", configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']]);
                    silence_timeout_id.current = setTimeout(turnChange_to_speaking, configRef.current['silence_threshold'][flowArr.current[stageIndexRef.current]['question_type']])
                }

                if (current_state == "SPEAKING" && isbargein_enabled.current == true && last_response_remaining_time.current > 2000) {
                    bargedIn();
                }
            };

            recognizer.current.recognized = (s: any, e: any) => {
                if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
                    console.log(`Recognized: ${e.result.text}`);
                    if (current_state == "LISTENING") {

                        let length_of_arr = conversationRef.current.length;
                        if (length_of_arr == 0 || conversationRef.current[length_of_arr - 1]["turn"] != "user" ) {
                            conversationRef.current.push({ "answer": "", "turn": "user" });
                            length_of_arr += 1;
                        }
                        conversationRef.current[length_of_arr]["answer"] += (" " + e.result.text);
                    }

                    // Here you can send the recognized text to your chatbot's logic
                } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
                    console.log('No speech could be recognized.');
                }
            };
            startRecording();
            recognizer.current.startContinuousRecognitionAsync();
            set_microphone_state(true);
            turnChange_to_speaking();
            clearInterval(timerIntervalId.current);
            clearTimeout(turn_timeout_id.current);
        }
        else {
            //    exit_interview();
            console.log("hereeee");
            pauseAudio();
            recognizer.current.stopContinuousRecognitionAsync();
            azureSpeechSynthesisRef.current?.speechSynthesizer.close();
            console.log("here")
            azureSpeechSynthesisRef.current.player = null; 
            set_microphone_state(false);
            clearTimeout(turn_timeout_id.current);
            clearInterval(timerIntervalId.current);
            clearTimeout(silence_timeout_id.current);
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
    function countWords(sentence: string) {
        // Split the sentence into words based on spaces and filter out empty strings
        const words = sentence.trim().split(/\s+/);
        return words.length;
    }

    useEffect(() => { if (has_handle_microphone_called.current == false) { handle_microphone(); has_handle_microphone_called.current = true; } }, [])
    return (
        <main className="flex-grow flex h-full flex-col justify-center items-center p-4">
            <div className=" w-[100%] lg:w-[60%] h-full bg-white rounded-lg shadow-lg p-4 flex flex-col justify-between items-center">
                <div className="text-2xl font-bold mb-4 h-[5%]  ">
                    {formatTime(timeLeft)}
                </div>

                <ToastContainer
                    position="top-center"
                    pauseOnHover
                    closeOnClick
                    draggable
                />

                {/* Speaking Circle */}
                {/* <div 
                    className={`w-48 h-48 rounded-full bg-gradient-to-r from-pink-400 via-sky-400 to-violet-400 
                        transition-transform duration-50 ease-out`}
                    style={{ transform: `scale(${pulseScale})`,
                    backgroundSize: '400% 400%',
                    animation: 'gradient-xy 15s ease infinite' }}
                >
                </div> */}
                <div >
                    {current_state == "Test Ended" ? (<Success_Circle />) : <Speaking_Circle current_state={current_state} />}
                </div>

                {/* <Speaking_Circle current_state={current_state} /> */}

                <div className="text-lg font-bold text-gray-700 mb-4">
                    {current_state || "Waiting to start..."}
                </div>

                <div className="flex gap-4 mt-8">
                    <button
                        onClick={handle_microphone}
                        // onClick = {onOpen}
                        disabled={isTestEnded.current}
                        className="px-6 py-2 bg-red-400 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                        {microphone_state ? "Exit Assessment" : "Test has been ended"}
                    </button>

                    <>
                        {/* <Button onPress={onOpen}>Open Modal</Button> */}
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
                                            <Button color="primary" onPress={onClose} onClick={() => { console.log("clicked for exit interview "); exit_interview(); }}  >
                                                Exit Interview
                                            </Button>
                                        </ModalFooter>
                                    </>
                                )}
                            </ModalContent>
                        </Modal>
                    </>

                </div>


            </div>
        </main>
    )
})