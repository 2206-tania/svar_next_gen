'use client'
import { useEffect, useRef, useState } from "react";
// import Fs from "./components/fs/page";
import RS from "../components/rs/page";
import LR from "../components/lr/page";
// import RetellComponent from "./components/retell_ai/page";
// import NewRetell from "./components/temp_retell_ai/page";
// import FS_New from "./components/fs_new/page";
import LS from "../components/ls/page";
// import FS_Conversation from "./components/fs_new/conversation/page";
import FS_Main from "../components/fs_total/page";
import QuesAnsConversational from "../components/ques_ans_conv/page";
import Login from "../components/login/page";
import SystemRequirements from "../components/sysReq/page";
import PostInterview from "../components/post_interview/page";
import MasterPage from "../components/master_page/page";
import NewLogin from "@/components/new_login/page";
import NewSystemRequirements from "@/components/sysReq/new_page";



export default function Home() {
  const [section, setSection] = useState("");
  const [fs_part, set_fs_part] = useState("first_instructions");
  const [total_time, set_total_time] = useState(300);
  const mainTimerIntervalId = useRef();
  const userNameRef = useRef<string>("")
  const formatTime = (seconds: number) => {
    if (section != "QuesAnsConversational" || fs_part != "ConversationQuesAns") {
      return ""
    }
    if (seconds < 0) {
      seconds = 0;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };
  const session_id = useRef<string>();

  useEffect(() => {
    if (sessionStorage.getItem("section") == null) {
      setSection("SystemRequirements");
    }
    else {
      setSection(sessionStorage.getItem("section"));
    }
    if (sessionStorage.getItem("sessionID") == null) {
      const timestampPart = String(Date.now()).slice(-5);
      const randomPart = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
      session_id.current = `${timestampPart}${randomPart}`
      sessionStorage.setItem('sessionID', session_id.current)
    }
    else {
      session_id.current = sessionStorage.getItem("sessionID")
    }
  }, [])

  useEffect(() => {
    sessionStorage.setItem('section', (section));
  }, [section])

  useEffect(() => {
    if (section == "QuesAnsConversational" && fs_part == "ConversationQuesAns" && ((!mainTimerIntervalId.current) || mainTimerIntervalId.current == null)) {
      // mainTimerIntervalId.current = setInterval(() => { if (total_time <= 0) { clearInterval(mainTimerIntervalId.current); } else { set_total_time((time) => (time - 1)); } }, 1000)
    }
  }, [section, fs_part])

  const handleCopy = () => {
    if (session_id.current) {
      navigator.clipboard.writeText(session_id.current)
    }
  };

  return (

    <>
      <div className="box-border text-xl bg-green-400 font-bold h-[7%]  p-1 border-black flex justify-between items-center">
        <img src="/t1/SHL-LOGO-1.png" alt="SHL" className="h-6" />

        <div className="h-full flex flex-row items-center ">
          {/* <div className=" text-md font-semibold" >
            {session_id.current} </div> */}

          {(section != "Login" && section != "NewLogin") && <div className="flex flex-row font-normal text-sm">

            <div className="flex-col text-end">
              <div>{userNameRef.current}</div>
              <div className="flex" onClick={handleCopy} >
                <div>{session_id.current}</div>
                <div className="my-auto ml-1">
                  <img src="/t1/copy.png" alt="User" className="h-3 my-auto" />
                </div>
              </div>
            </div>
            <div className="my-auto ml-2">
              <img src="/t1/user-logo.png" alt="User" className="h-6" />

            </div>
          </div>
          }

          {/* <Snippet symbol="" size="sm" variant="bordered" tooltipProps={{
            color: "foreground",
            content: "",
            disableAnimation: true,
            // placement: "right",
            closeDelay: 0,
          }} classNames={{ base: "mr-2 flex flex-row p-0 ", copyButton: "" }} ></Snippet> */}
          {/* <div className="text-gray-700">{formatTime(total_time)}</div> */}
        </div>
      </div>
      <div className=" w-full h-[93%] bg-white ">
        <div className="h-full w-full ">
          {section == "NewLogin" && <NewLogin setSection={setSection} session_id={session_id} userNameRef={userNameRef} />}
          {section == "Login" && <Login setSection={setSection} session_id={session_id} userNameRef={userNameRef} />}
          {section == "SystemRequirements" && <NewSystemRequirements setSection={setSection} />}
          {/* Realtimer */}
          {/* {section == "FS" && <Fs section={section} setSection={setSection} />} */}
          {section == "RS" && <RS setSection={setSection} session_id={session_id} />}
          {section == "LR" && <LR setSection={setSection} session_id={session_id} />}
          {/* {section == "RR" && <NewRetell />} */}
          {section == 'LS' && <LS setSection={setSection} session_id={session_id} />}
          {/* {section == "FS_New" && <FS_New section={section} setSection={setSection} session_id ={session_id} /> } */}
          {/* Retell */}
          {/* {section == "FS_Conversation" && <FS_Conversation  section={section} setSection={setSection}  /> } */}
          {/* {section == "Custom_Conversation" && <Custom_Conversation  section={section} setSection={setSection} session_id ={session_id} /> } */}
          {section == "FS_Main" && <FS_Main session_id={session_id} setSection={setSection} />}

          {section == "QuesAnsConversational" && <QuesAnsConversational session_id={session_id} setSection={setSection} fs_part={fs_part} set_fs_part={set_fs_part} total_time={total_time} />}
          {section == "PostInterview" && <PostInterview />}
          {section == "MasterPage" && <MasterPage setSection={setSection} />}
        </div>
      </div>
    </>
  );
}
