'use client'
import { useEffect, useMemo, useRef, useState } from "react";

import FS_Main from "../components/fs_total/page";
import QuesAnsConversational from "../components/ques_ans_conv/page";

import PostInterview from "../components/post_interview/page";
import MasterPage from "../components/master_page/page";
import NewLogin from "@/components/new_login/page";
import NewSystemRequirements from "@/components/sysReq/new_page";
import NavBar from "@/components/navBar/page";

import RS from "@/components/rs/total";
import LR from "@/components/lr/total";
import LS from "@/components/ls/total";
import SS from "@/components/scene_speaks/total";



export default function Home() {
  const [section, setSection] = useState("");
  const [fs_part, set_fs_part] = useState("first_instructions");
  const [total_time, set_total_time] = useState(300);
  const mainTimerIntervalId = useRef();
  const userNameRef = useRef<string>("")
  const [isNavBarOpen , setIsNavBarOpen] = useState<boolean>(true);
  const [isMobile , setIsMobile] = useState<boolean>(false);
  useEffect(()=>{
    if (window){
      if (window.innerWidth < 786){

        setIsMobile(true);
        setIsNavBarOpen(false);
      }
      else {
        setIsNavBarOpen(true);
      }
    }
  },[])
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
  const session_id = useRef<string|null>(null);

  useEffect(() => {
    if (sessionStorage.getItem("section") == null) {
      setSection("QuesAnsConversational");
    }
    else {
      const tempSection = sessionStorage.getItem("section")
      if (tempSection != null){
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
      if (sessionStorage.getItem("sessionID")){
      session_id.current = sessionStorage.getItem("sessionID")}
      else {
        session_id.current = null;
      }
    }
    const tempUserName:string|null = sessionStorage.getItem("userName")
    if (tempUserName != null){
      userNameRef.current = tempUserName;
    }
  }, [])

  useEffect(() => {
    sessionStorage.setItem('section', (section));
  }, [section])

  useEffect(() => {
    if (section == "QuesAnsConversational" && fs_part == "ConversationQuesAns" && ((!mainTimerIntervalId.current) || mainTimerIntervalId.current == null)) {
    }
  }, [section, fs_part])

  const handleCopy = () => {
    if (session_id.current) {
      navigator.clipboard.writeText(session_id.current)
    }
  };

  
    
    const widthOfMainEle =useMemo(()=>{
    if (section == "NewLogin" || section == "Login" || section == "SystemRequirements" || section == "PostInterview"){
      return 'w-full';
    }
    if (isMobile == true){
      return "w-full"
    }
    else if (isNavBarOpen){
      return 'w-[80%]';
    }
    else {
      return "w-[95%]"
    }
  },[isNavBarOpen, section , isMobile])


  return (

    <>
      <div className="box-border text-xl bg-green-400 font-bold h-[7%]  p-1 border-black flex justify-between items-center">
        <img src="/t1/SHL-LOGO-1.png" alt="SHL" className="h-6" />

        <div className="h-full flex flex-row items-center ">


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

        </div>
      </div>
      <div className=" w-full h-[93%] bg-white flex flex-row">
        {((section && section!= "" &&section != "NewLogin" && section != "SystemRequirements" && section!="PostInterview" ) && isMobile==false) && <NavBar currentState={section} isNavBarOpen={isNavBarOpen} setIsNavBarOpen={setIsNavBarOpen} isMobile={isMobile} />}
        <div className={`h-full ${widthOfMainEle}`}>
          {section == "NewLogin" && <NewLogin setSection={setSection} session_id={session_id} userNameRef={userNameRef} />}
          {section == "SystemRequirements" && <NewSystemRequirements setSection={setSection} />}
          
          {section == "RS" && <RS setSection={setSection} session_id ={session_id} />}

          {section == 'LR' && <LR setSection={setSection} session_id ={session_id}  />}

          {section == 'LS' && <LS setSection={setSection}  session_id ={session_id} />}
          

          {section == "FS_Main" && <FS_Main session_id={session_id} setSection={setSection} />}

          {section == "QuesAnsConversational" && <QuesAnsConversational session_id={session_id} setSection={setSection} fs_part={fs_part} set_fs_part={set_fs_part} total_time={total_time} />}
          {section == "PostInterview" && <PostInterview />}
          {section == "MasterPage" && <MasterPage setSection={setSection} />}
          {section == "SS" && <SS  setSection={setSection} session_id ={session_id} />}
        </div>
      </div>
    </>
  );
}
