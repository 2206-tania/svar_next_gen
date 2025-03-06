import React, { Dispatch, SetStateAction, useState } from "react";
import { FaStar } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
// import { useRouter } from 'next/router';

const StarRating = ({ name, value, onChange, label }: { name: string, label: string, value: number, onChange: any }) => {
  const [hoverValue, setHoverValue] = useState(null);
  const stars = Array(5).fill(0);
  

  const handleClick = (val: any) => {
    onChange({ target: { name, value: val } });
  };

  const handleMouseOver = (val: any) => {
    setHoverValue(val);
  };

  const handleMouseLeave = () => {
    setHoverValue(null);
  };

  return (
    <div className="mb-4">
      <ToastContainer
        position="top-center"
        pauseOnHover
        closeOnClick
        draggable
      />
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex">
        {stars.map((_, index) => {
          const ratingValue = index + 1;
          return (
            <FaStar
              key={index}
              className={`star-icon cursor-pointer transition-colors duration-200 ${ratingValue <= (hoverValue || value) ? 'text-yellow-500' : 'text-gray-300'
                }`}
              size={30}
              onClick={() => handleClick(ratingValue)}
              onMouseOver={() => handleMouseOver(ratingValue)}
              onMouseLeave={handleMouseLeave}
            />
          );
        })}
      </div>
    </div>
  );
};

const ModernPostInterviewFeedbackForm = ({ setPostInterviewStage, consoleLog }: { setPostInterviewStage: Dispatch<SetStateAction<string>>, consoleLog: (msg: string) => void }) => {
  const [formData, setFormData] = useState<any>({
    realtimeInstructions: 0,
    realtimeIntuitive: 0,
    realtimeFlow: 0,
    dialogueInstructions: 0,
    dialogueEngaging: 0,
    readInstructions: 0,
    readRelatable: 0,
    listenRepeatInstructions: 0,
    listenRepeatAudio: 0,
    listenSummarizeInstructions: 0,
    listenSummarizeClarity: 0,
    listenSummarizeTime: 0,
    sceneInstructions: 0,
    sceneEngaging: 0,
    overallExperience: 0,
    beneficialElements: "",
    areasForImprovement: "",
  });
  // const router = useRouter();
  

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();

    const ratings_arr_keys = [
      "realtimeInstructions", "realtimeIntuitive", "realtimeFlow",
      "dialogueInstructions", "dialogueEngaging", "readInstructions",
      "readRelatable", "listenRepeatInstructions", "listenRepeatAudio",
      "listenSummarizeInstructions", "listenSummarizeClarity", "listenSummarizeTime",
      "sceneInstructions", "sceneEngaging", "overallExperience"
    ];

    for (let i = 0; i < ratings_arr_keys.length; i += 1) {
      if (ratings_arr_keys[i] in formData && formData[ratings_arr_keys[i]] == 0) {
        toast.error("Please fill all the ratings.");
        return;
      }
    }

    consoleLog("Prolific Form Submitted: " + JSON.stringify(formData));
    setPostInterviewStage("Ended");
    
    setTimeout(()=>{
      const targetUrl = 'https://app.prolific.com/submissions/complete?cc=CE8VCH4I';
      // router.push(targetUrl);
      window.location.href = targetUrl;
    },1000);

  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 shadow-xl rounded-xl ">
      <h2 className="text-2xl font-bold mb-5 text-gray-800">Post Interview Feedback</h2>
      <p className="mb-6 text-gray-700">Thank you for taking this assessment. Please help us understand your experience.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
      

        {/* Realtime Conversation */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Realtime Conversation</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="realtimeInstructions" value={formData.realtimeInstructions} onChange={handleChange} />
          <StarRating label="How intuitive did you find the real-time conversation interface?" name="realtimeIntuitive" value={formData.realtimeIntuitive} onChange={handleChange} />
          <StarRating label="How satisfied are you with the conversation flow?" name="realtimeFlow" value={formData.realtimeFlow} onChange={handleChange} />
        </div>

        {/* Dialogue Discovery */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Dialogue Discovery</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="dialogueInstructions" value={formData.dialogueInstructions} onChange={handleChange} />
          <StarRating label="How engaging was the conversational flow?" name="dialogueEngaging" value={formData.dialogueEngaging} onChange={handleChange} />
        </div>

        {/* Read and Speak */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Read and Speak</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="readInstructions" value={formData.readInstructions} onChange={handleChange} />
          <StarRating label="Was the text content easy to understand and relatable?" name="readRelatable" value={formData.readRelatable} onChange={handleChange} />
        </div>

        {/* Listen and Repeat */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Listen and Repeat</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="listenRepeatInstructions" value={formData.listenRepeatInstructions} onChange={handleChange} />
          <StarRating label="Was the audio quality clear and easy to understand?" name="listenRepeatAudio" value={formData.listenRepeatAudio} onChange={handleChange} />
        </div>

        {/* Listen and Summarize */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Listen and Summarize</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="listenSummarizeInstructions" value={formData.listenSummarizeInstructions} onChange={handleChange} />
          <StarRating label="How clear and concise were the audio summaries?" name="listenSummarizeClarity" value={formData.listenSummarizeClarity} onChange={handleChange} />
          <StarRating label="Do you think the time provided to summarise the story was enough?" name="listenSummarizeTime" value={formData.listenSummarizeTime} onChange={handleChange} />
        </div>

        {/* Scene Speaks */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Scene Speaks</h3>
          <StarRating label="Were the instructions provided clear and helpful?" name="sceneInstructions" value={formData.sceneInstructions} onChange={handleChange} />
          <StarRating label="How engaging were the visual scenes in aiding your understanding?" name="sceneEngaging" value={formData.sceneEngaging} onChange={handleChange} />
        </div>

        {/* Overall Feedback */}
        <div className="border p-4 rounded">
          <h3 className="text-xl font-semibold mb-2">Overall Feedback</h3>
          <StarRating label="On a scale from 1 to 5, how would you rate the overall experience?" name="overallExperience" value={formData.overallExperience} onChange={handleChange} />
          <div>
            <label htmlFor="beneficialElements" className="block text-sm font-medium text-gray-700 mb-2">What elements of the assessment did you find most beneficial?</label>
            <textarea id="beneficialElements" name="beneficialElements" placeholder="Enter your feedback here" className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 h-24" onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="areasForImprovement" className="block text-sm font-medium text-gray-700 mb-2">Are there any areas you feel could be improved?</label>
            <textarea id="areasForImprovement" name="areasForImprovement" placeholder="Enter your feedback here" className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 h-24" onChange={handleChange} required />
          </div>
        </div>



        <button type="submit" className="w-full bg-gray-500 hover:bg-green-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
          Submit Feedback
        </button>
      </form>
    </div>
  );
};

export default ModernPostInterviewFeedbackForm;