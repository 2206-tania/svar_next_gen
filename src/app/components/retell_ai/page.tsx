import { useEffect, useRef } from "react";
import Retell from "retell-sdk";
import { RetellWebClient } from "retell-client-js-sdk";




export default function RetellComponent() {

    const retell_client = useRef<any>(null);
    const web_call_response = useRef<any>();
    const agentId = useRef<any>(null)

    async function retellCreateWebCall(){
        if (retell_client.current == null){
            return;
        }
        const params: Retell.AgentCreateParams = {
            // llm_websocket_url: 'ws://localhost:2503/llm-websocket/test123',
            llm_websocket_url :'wss://ab45-54-85-214-154.ngrok-free.app/llm-websocket/',
            voice_id: '11labs-Adrian',
          };

        const agentResponse: Retell.AgentResponse = await retell_client.current.agent.create(params);
        agentId.current = agentResponse.agent_id
        console.log("ressss", agentResponse)
        // const response = await fetch("http://localhost:2504/create-web-call", {
        //     method: "POST",
        //     headers: {
        //       "Content-Type": "application/json",
        //     },
        //     body: JSON.stringify({
        //       // agent_id : agentId.current
        //       agent_id: 'agent_f58c1fccc80ff50be1b2304f52', // Pass the agentId as agent_id
        //       // You can optionally add metadata and retell_llm_dynamic_variables here if needed
        //       // metadata: { your_key: "your_value" },
        //       // retell_llm_dynamic_variables: { variable_key: "variable_value" }
        //     }),
        //   }).then(()=>{console.log("dddddddd done")}).catch(()=>{console.log("nnnnnn not done")});

        const payload = { agent_id : agentId.current }; 
      //   const response = await fetch('https://api.retellai.com/v2/create-web-call', {
      //     method: 'POST',
      //     headers: {
      //         'Authorization': 'Bearer fb6b93e0-cff6-483d-b2ea-28266e752bd8',
      //         'Content-Type': 'application/json',
      //     },
      //     body: JSON.stringify(payload)
      // });
      // const response = retell_client.current.create_web_call(agent_id ='agent_f58c1fccc80ff50be1b2304f52')
          
          const webCallResponse = await retell_client.current.call.createWebCall({ agent_id: agentId.current });
          console.log("call responseee", webCallResponse)
    }

    useEffect( () => {
        retell_client.current = new Retell({
            apiKey: 'fb6b93e0-cff6-483d-b2ea-28266e752bd8',
            timeout : 3000
          });
          console.log("clienttt", retell_client.current)

          retellCreateWebCall()
        
          

    }, [])

    return (<div>

    </div>);
}