'use client'
import { useEffect, useMemo, useRef, useState } from "react";

import FS_Main from "../components/fs_total/page";
import QuesAnsConversational from "../components/ques_ans_conv/page";

// import PostInterview from "../components/post_interview/page";
import PostInterview from "../components/post_interview/new_page";
import MasterPage from "../components/master_page/page";
import NewLogin from "@/components/new_login/page";
import NewSystemRequirements from "@/components/sysReq/new_page";
import NavBar from "@/components/navBar/page";

import RS from "@/components/rs/total";
import LR from "@/components/lr/total";
import LS from "@/components/ls/total";
import SS from "@/components/scene_speaks/total";
import 'react-toastify/dist/ReactToastify.css';
import PreInterviewSurvey from "@/components/pre_interview_form/page";



export default function Home() {
  const [section, setSection] = useState("");
  const [fs_part, set_fs_part] = useState("first_instructions");
  const mainTimerIntervalId = useRef();
  const userNameRef = useRef<string>("")
  const [isNavBarOpen, setIsNavBarOpen] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const allLogsArr = useRef<string[]>([]);
  // const moduleID = "1234";
  // const moduleID = "9876";
  const moduleIDRef = useRef<string>("2345");
  const maxLogsLimit = 10;
  const max_logs_retries = 3;

  const [postInterviewStage, setPostInterviewStage] = useState<string>("feedback")


  const sectionNameMap: any = {
    "QuesAnsConversational": "Realtime",
    "FS_Main": "Dialogue Discovery",
    "RS": "Read and Speak",
    "LR": "Listen and Repeat",
    "LS": "Listen and Summarize",
    "SS": "Scene Speaks"
  }


  useEffect(() => {
    if (window) {
      if (window.innerWidth < 786) {

        setIsMobile(true);
        setIsNavBarOpen(false);
      }
      else {
        setIsNavBarOpen(true);
      }

      window.onbeforeunload = () => {
        const logBatch = [...allLogsArr.current];
        allLogsArr.current = [];
        sendLogsToBackend(logBatch);
      }
    }
  }, []);
  
  const [transitionMap, setTransitionMap] = useState<any | null>(null);
  const [navBarList, setNavBarList] = useState<any[]>([]);
  const [sectionStringMap, setSectionStringMap] = useState<any>()

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_Transition_Arr) {
      return;
    }
    if (process.env.NEXT_PUBLIC_Module_ID){
      moduleIDRef.current = process.env.NEXT_PUBLIC_Module_ID;
    }
    const tempTransition_Arr: string[] = process.env.NEXT_PUBLIC_Transition_Arr.split(",")
    setNavBarList(tempTransition_Arr.filter((item) => { if (item == "NewLogin" || item == "SystemRequirements" || item == "PostInterview"|| item == "PreInterviewSurvey") return false; return true; }).map((item: string, index) => { return { "label": sectionNameMap[item], "section": item }; }));
    const tempSectionStringMapArr = tempTransition_Arr.filter((item) => { if (item == "NewLogin" || item == "SystemRequirements" || item == "PostInterview" || item == "PreInterviewSurvey") return false; return true; })
    const sectionStringMaptemp: any = {}
    tempSectionStringMapArr.forEach((item, index) => {
      sectionStringMaptemp[item] = "Section " + String.fromCharCode(65 + index) + ": " + sectionNameMap[item]
    })
    setSectionStringMap(sectionStringMaptemp);
    const temp: any = { "start": tempTransition_Arr[0] }

    for (let i = 0; i < tempTransition_Arr.length - 1; i++) {

      temp[tempTransition_Arr[i]] = tempTransition_Arr[i + 1];
    }
    setTransitionMap(temp);
  }, []);
  const session_id = useRef<string | null>(null);
  const [isSessionIdCopied, setIsSessionIdCopied] = useState<boolean>(false)

  useEffect(() => {
    if (sessionStorage.getItem("section") == null) {

      if (transitionMap) {
        setSection(transitionMap["start"])
      }
    }
    else {
      const tempSection = sessionStorage.getItem("section")
      if (tempSection != null) {
        setSection(tempSection);
      }
    }
    if (sessionStorage.getItem("sessionID") == null) {
      const timestampPart = String(Date.now()).slice(-5);
      const randomPart = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
      session_id.current = `${timestampPart}${randomPart}`
      sessionStorage.setItem('sessionID', session_id.current)
    }
    else {
      if (sessionStorage.getItem("sessionID")) {
        session_id.current = sessionStorage.getItem("sessionID")
      }
      else {
        session_id.current = null;
      }
    }
    const tempUserName: string | null = sessionStorage.getItem("userName")
    if (tempUserName != null) {
      userNameRef.current = tempUserName;
    }
  }, [transitionMap])

  useEffect(() => {
    // if (section == "PostInterview") {
      const logBatch = [...allLogsArr.current];
      allLogsArr.current = [];
      sendLogsToBackend(logBatch);
    // }
    if (section) {
      sessionStorage.setItem('section', (section));
    }
  }, [section, postInterviewStage])

  useEffect(() => {
    if (section == "QuesAnsConversational" && fs_part == "ConversationQuesAns" && ((!mainTimerIntervalId.current) || mainTimerIntervalId.current == null)) {
    }
  }, [section, fs_part])

  const handleCopy = () => {
    if (session_id.current) {
      navigator.clipboard.writeText(session_id.current);
      setIsSessionIdCopied(true);
    }
  };

  const sendLogsToBackend = async (message: string[]) => {
    // console.log(message);
    // return;
    const session_id = sessionStorage.getItem("sessionID");
    let retries_count = 0;
    while (retries_count < max_logs_retries) {
      try {
        console.log("sending logs with retries count: ", retries_count)
        const response = await fetch('https://labs.shl.com/svar-next-gen-frontend/save_fs_logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ logs: message, session_id: session_id, moduleId: moduleIDRef.current }),
        });
        if (response.ok) {
          retries_count = max_logs_retries;
        }
        else {
          retries_count += 1;
        }
      }
      catch (err) {
        retries_count += 1;
        consoleLog("unable to send logs " + JSON.stringify(err));
        allLogsArr.current = [ ...message, ...allLogsArr.current ];
      }
    }
  }

  const consoleLog = (msg: string) => {
    const timestampedLog = `[${new Date().toISOString()}] ${msg}`;
    // const timestampedLog = msg
    console.log(timestampedLog);
    allLogsArr.current.push(timestampedLog);

    if (allLogsArr.current.length > maxLogsLimit) {
      const logBatch = [...allLogsArr.current];
      allLogsArr.current = [];
      sendLogsToBackend(logBatch);
    }
  }



  const widthOfMainEle = useMemo(() => {
    if (section == "NewLogin" || section == "Login" || section == "SystemRequirements" || section == "PostInterview" || section =="PreInterviewSurvey") {
      return 'w-full';
    }
    if (isMobile == true) {
      return "w-full"
    }
    else if (isNavBarOpen) {
      return 'w-[80%]';
    }
    else {
      return "w-[95%]"
    }
  }, [isNavBarOpen, section, isMobile]);




  return (

    <>
      <div className="box-border text-xl bg-green-400 font-bold h-[8%]  p-1 border-black flex justify-between items-center">
        <img src="/t1/SHL-LOGO-1.png" alt="SHL" className="h-6" />

        <div className="h-full flex flex-row items-center ">


          {(section != "Login" && section != "NewLogin") && <div className="flex flex-row font-normal text-sm">

            <div className="flex-col text-end">
              <div>{userNameRef.current}</div>
              <div className="flex" onClick={handleCopy} >
                <div>{session_id.current}</div>
                <div className="my-auto ml-1">
                  <img
                    src={isSessionIdCopied ? "/t1/copy_done.png" : "/t1/copy.png"}
                    alt="Copy Icon"
                    className="h-4 my-auto"
                  />

                </div>
              </div>
            </div>
            <div className="my-auto ml-2">
              <img src="/t1/user-logo.png" alt="User" className="h-6" />

            </div>
          </div>
          }

        </div>
      </div>
      {transitionMap && <div className=" w-full h-[92%] bg-white flex flex-row">
        {((section && section != "" && section != "NewLogin" && section != "SystemRequirements" && section != "PostInterview" && section != "PreInterviewSurvey") && isMobile == false) && <NavBar currentState={section} isNavBarOpen={isNavBarOpen} setIsNavBarOpen={setIsNavBarOpen} isMobile={isMobile} navBarItemsList={navBarList} />}
        <div className={`h-full ${widthOfMainEle}`}>
          {section == "NewLogin" && <NewLogin setSection={setSection} session_id={session_id} userNameRef={userNameRef} consoleLog={consoleLog} transitionMap={transitionMap} />}
          {section == "PreInterviewSurvey" && <PreInterviewSurvey consoleLog={consoleLog} setSection={setSection}  transitionMap={transitionMap}/> }
          {section == "SystemRequirements" && <NewSystemRequirements setSection={setSection} transitionMap={transitionMap} consoleLog={consoleLog} />}

          {section == "RS" && <RS setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["RS"]} />}

          {section == 'LR' && <LR setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["LR"]} />}

          {section == 'LS' && <LS setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["LS"]} />}

          {section == "FS_Main" && <FS_Main session_id={session_id} setSection={setSection} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["FS_Main"]} />}

          {section == "QuesAnsConversational" && <QuesAnsConversational session_id={session_id} setSection={setSection} fs_part={fs_part} set_fs_part={set_fs_part} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["QuesAnsConversational"]} />}
          {section == "PostInterview" && <PostInterview postInterviewStage={postInterviewStage} setPostInterviewStage={setPostInterviewStage} consoleLog={consoleLog} />}
          {section == "MasterPage" && <MasterPage setSection={setSection} />}
          {section == "SS" && <SS setSection={setSection} session_id={session_id} consoleLog={consoleLog} transitionMap={transitionMap} sectionString={sectionStringMap["SS"]} />}
        </div>
      </div>}
    </>
  );
}
