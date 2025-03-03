"use client";

import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Select, SelectItem, Button, RadioGroup, Radio, Input } from "@nextui-org/react";

const ethnicityOptions = [
    { label: "White", description: "A person having origins in any of the original peoples of Europe, the Middle East, or North Africa." },
    { label: "Black", description: "A person having origins in any of the Black racial groups of Africa." },
    { label: "Asian", description: "A person having origins in any of the original peoples of Asia excluding the Indian subcontinent and the Middle East. For example, Cambodia, China, India, Japan, Korea, Malaysia, Pakistan, the Philippine Islands, Thailand, and Vietnam." },
    { label: "Indian or Other People of the Indian Subcontinent", description: "A person having origins in any of the original peoples of the Indian subcontinent including, for example, India, Nepal, Bangladesh, Pakistan, Bhutan, Sri Lanka, and the Maldives." },
    { label: "Middle Eastern or North African", description: "A person having origins in any of the original peoples of the Middle East or North Africa including, for example, Algeria, Bahrain, Djibouti, Egypt, Iran, Iraq, Israel, Jordan, Kuwait, Lebanon, Libya, Malta, Morocco, Oman, Qatar, Saudi Arabia, Syria, Tunisia, United Arab Emirates, Palestine, and Yemen." },
    { label: "Native Hawaiian or Other Pacific Islander", description: "A person having origins in any of the original peoples of Hawaii, Guam, Samoa, or other Pacific Islands." },
    { label: "Native North American or Alaskan", description: "A person having origins in any of the original peoples of North and South America (including Central America), and who maintains tribal affiliations or community attachment." },
    { label: "Prefer not to answer", description: "" }
];

const disabilityOptions = [
    "Motor impairments – e.g. Multiple Sclerosis, Cerebral Palsy, Limb Loss",
    "Visual Impairments - e.g. Macular degeneration, Glaucoma, Retina Pigmentosa",
    "Hearing – Deafness, Hearing loss",
    "Prefer not to answer",
    "I do not have a disability"
];

export default function PreInterviewSurvey({consoleLog,setSection, transitionMap}:{ consoleLog : (msg: string) => void , setSection: Dispatch<SetStateAction<string>>,transitionMap:any}) {
    const [formData, setFormData] = useState<any>({
        prolific_id: "",
        hispanic_or_latino: "",
        english_first_language: "",
        ethnicity: [],
        age: "",
        gender: "",
        disability: [],
        employment_status: []
    });

    const handleInputChange = (name: string, value: string) => {
        setFormData((prev: any) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSelectChange = (name: string, values: any) => {
        setFormData((prev: any) => ({
            ...prev,
            [name]: Array.from(values),
        }));
    };

    const handleRadioChange = (name: string, value: string) => {
        setFormData((prev: any) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e: any) => {
        e.preventDefault();
        
        // Validate form fields
        if (!formData.prolific_id || !formData.hispanic_or_latino || !formData.english_first_language || formData.ethnicity.length === 0 || !formData.age || !formData.gender || formData.disability.length === 0) {
            alert("Please fill in all required fields before submitting.");
            return;
        }
        consoleLog(JSON.stringify(formData));
        consoleLog("Candidate exiting from Prolific Feedback Form Page");
        consoleLog(" Candidate exiting from Prolific Feedback Form Page by CLICKING NEXT");
        setSection(transitionMap["PreInterviewSurvey"])  ;      
    };

    useEffect(()=>{
        consoleLog("Candidate entered in Prolific Feedback Form Page");
    },[])

    return (
        <div className="w-[100%] lg:w-[60%] mx-auto p-6 bg-white shadow-md rounded-lg">
            <h2 className="text-2xl font-semibold mb-4">Demographic Survey</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Prolific ID */}
                <Input
                    label="Prolific ID"
                    placeholder="Enter your Prolific ID"
                    className="w-full"
                    value={formData.prolific_id}
                    onChange={(e) => handleInputChange("prolific_id", e.target.value)}
                />

                {/* English First Language */}
                <RadioGroup
                    label="Is English your first language?"
                    orientation="horizontal"
                    onValueChange={(value) => handleRadioChange("english_first_language", value)}
                >
                    <Radio value="Yes">Yes</Radio>
                    <Radio value="No">No</Radio>
                </RadioGroup>


                {/* Hispanic or Latino */}
                <RadioGroup
                    label="Are you Hispanic or Latino?"
                    orientation="horizontal"
                    onValueChange={(value) => handleRadioChange("hispanic_or_latino", value)}
                >
                    <Radio value="Yes">Yes</Radio>
                    <Radio value="No">No</Radio>
                    <Radio value="Prefer not to answer">Prefer not to answer</Radio>
                </RadioGroup>

                

                {/* Racial/Ethnic Background */}
                <Select
                    label="Racial/Ethnic Background"
                    placeholder="Choose..."
                    selectionMode="multiple"
                    onSelectionChange={(values) => handleSelectChange("ethnicity", values)}
                    className="w-full"
                >
                    {ethnicityOptions.map(({ label, description }) => (
                        <SelectItem key={label} value={label} description={description}>
                            {label}
                        </SelectItem>
                    ))}
                </Select>

                {/* Age */}
                <Input
                    label="Age"
                    type="number"
                    placeholder="Enter your age"
                    className="w-full"
                    value={formData.age}
                    onChange={(e) => handleInputChange("age", e.target.value)}
                />

                {/* Gender */}
                <RadioGroup
                    label="Gender"
                    orientation="horizontal"
                    onValueChange={(value) => handleRadioChange("gender", value)}
                >
                    <Radio value="Male">Male</Radio>
                    <Radio value="Female">Female</Radio>
                    <Radio value="Prefer not to answer">Prefer not to answer</Radio>
                </RadioGroup>

                {/* Disability */}
                <Select
                    label="Do you consider yourself to have a disability?"
                    placeholder="Choose..."
                    selectionMode="multiple"
                    onSelectionChange={(values) => handleSelectChange("disability", values)}
                    className="w-full"
                >
                    {disabilityOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                            {option}
                        </SelectItem>
                    ))}
                </Select>

                {/* Submit Button */}
                <Button type="submit" color="primary" className="w-full mt-4">
                    Submit
                </Button>
            </form>
        </div>
    );
}
