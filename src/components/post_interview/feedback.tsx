import React, { Dispatch, SetStateAction, useState } from "react";
import { FaStar } from "react-icons/fa"; // For star icons
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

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

const ModernPostInterviewFeedbackForm = ({setPostInterviewStage, consoleLog}:{setPostInterviewStage:Dispatch<SetStateAction<string>>, consoleLog:(msg: string) => void}) => {
  const [formData, setFormData] = useState<any>({
    experience: 0,
    likedMost: "",
    frustrating: "",
    understanding: 0,
    speed: 0,
    missingFeatures: "",
    intuitive: 0,
    technicalIssues: "No",
    technicalissueDetails: "",
    clarity: 0,
    instructions: 0,
    instructionIssues: "",
    improvements: "",
    recommendation: 0,
    retry: 0,
    openFeedback: "",
  });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };



  const handleSubmit = (e: any) => {
    e.preventDefault();
    
    const ratings_arr_keys = ["experience", "understanding", "speed", "intuitive", "clarity", "instructions","recommendation","retry" ]
    for (let i=0;i<ratings_arr_keys.length; i+=1){
      if (ratings_arr_keys[i] in formData && formData[ratings_arr_keys[i]] == 0 ){
        toast.error("Please fill all the ratings.");
        return;
      }

    }

    consoleLog("Form Submitted: "   + JSON.stringify(formData));
    setPostInterviewStage("Ended")


  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 shadow-xl rounded-xl ">
      <h2 className="text-2xl font-bold mb-5 text-gray-800">Post Interview Feedback</h2>
      <p className="mb-6 text-gray-700">Thank you for taking this assessment. Please help us understand your experience.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Experience Rating */}
        <StarRating
          label="How would you rate your overall experience with this voice bot-based assessment?"
          name="experience"
          value={formData.experience}
          onChange={handleChange}
        />

        {/* Text Inputs */}
        <div>
          <label htmlFor="likedMost" className="block text-sm font-medium text-gray-700 mb-2">What did you like most about interacting with the voice bot ?</label>
          <textarea
            id="likedMost"
            name="likedMost"
            placeholder="Enter your feedback here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="frustrating" className="block text-sm font-medium text-gray-700 mb-2">What did you find most frustrating during your interaction? </label>
          <textarea
            id="frustrating"
            name="frustrating"
            placeholder="Enter your feedback here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          />
        </div>

        {/* Functionality Ratings */}
        <StarRating
          label="Did the voice bot understand your responses accurately?"
          name="understanding"
          value={formData.understanding}
          onChange={handleChange}
        />

        <StarRating
          label="How quick it was responsding to your responses?"
          name="speed"
          value={formData.speed}
          onChange={handleChange}
        />

        <div>
          <label htmlFor="missingFeatures" className="block text-sm font-medium text-gray-700 mb-2">Were there any features you expected but did not find? If so, please specify.  </label>
          <textarea
            id="missingFeatures"
            name="missingFeatures"
            placeholder="Enter your feedback here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          />
        </div>

        <StarRating
          label="How intuitive did you find the voice bot's interface?  "
          name="intuitive"
          value={formData.intuitive}
          onChange={handleChange}
        />



        {/* Technical Issues */}
        {/* <div>
          <label htmlFor="technicalIssues" className="block text-sm font-medium text-gray-700 mb-2">Did you encounter any technical issues while using the voice bot? </label>
          <select
            id="technicalIssues"
            name="technicalIssues"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          >
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>
        {formData.technicalIssues === "Yes" && (
          <div>
            <label htmlFor="issueDetails" className="block text-sm font-medium text-gray-700 mb-2">Describe the issue</label>
            <textarea
              id="issueDetails"
              name="issueDetails"
              placeholder="Describe the technical issue you encountered"
              className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
              onChange={handleChange}
              required
            />
          </div>
        )} */}


        <div>
          <label htmlFor="technicalissueDetails" className="block text-sm font-medium text-gray-700 mb-2">Did you encounter any technical issues while using the voice bot? If so, please specify.  </label>
          <textarea
            id="technicalissueDetails"
            name="technicalissueDetails"
            placeholder="Enter your feedback here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          />
        </div>

        <StarRating
          label="How would you rate the clarity of the voice bot's responses?   "
          name="clarity"
          value={formData.clarity}
          onChange={handleChange}
        />

        <StarRating
          label="How clear do you think the instructions in the various sections of the assessment were?   "
          name="instructions"
          value={formData.instructions}
          onChange={handleChange}
        />



        {/* Suggestions */}
        <div>
          <label htmlFor="improvements" className="block text-sm font-medium text-gray-700 mb-2">Any suggestions for improvement?</label>
          <textarea
            id="improvements"
            name="improvements"
            placeholder="Enter your suggestions here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
            required
          />
        </div>

        {/* Optional Fields */}
        <StarRating
          label="Would you recommend this Voice bot-based assessment? (Optional)"
          name="recommendation"
          value={formData.recommendation}
          onChange={handleChange}
        />

<StarRating
          label="How likely are you to attempt this Voice bot-based assessment again? "
          name="retry"
          value={formData.retry}
          onChange={handleChange}
        />

        <div>
          <label htmlFor="openFeedback" className="block text-sm font-medium text-gray-700 mb-2">Additional comments (Optional)</label>
          <textarea
            id="openFeedback"
            name="openFeedback"
            placeholder="Enter any additional comments here"
            className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md p-2"
            onChange={handleChange}
          />
        </div>

        <button  type="submit" className="w-full bg-gray-500 hover:bg-green-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
          Submit Feedback
        </button>
      </form>
    </div>
  );
};

export default ModernPostInterviewFeedbackForm;