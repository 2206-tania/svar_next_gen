'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export default function SystemRequirements() {
  const [isChrome, setIsChrome] = useState<boolean | null>(null)
  const [hasMicrophone, setHasMicrophone] = useState<boolean | null>(null)
  const [hasAudio, setHasAudio] = useState<boolean | null>(null)

  useEffect(() => {
    // Check if browser is Chrome
    const isChromeBrowser = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)
    setIsChrome(isChromeBrowser)
  }, [])

  const checkMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(track => track.stop())
      setHasMicrophone(true)
    } catch (err) {
      setHasMicrophone(false)
    }
  }

  const checkAudio = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      if (audioContext.state === 'running') {
        setHasAudio(true)
      } else {
        setHasAudio(false)
      }
      audioContext.close()
    } catch (err) {
      setHasAudio(false)
    }
  }

  const RequirementItem = ({ title, status }: { title: string, status: boolean | null }) => (
    <div className="flex items-center justify-between py-2">
      <span>{title}</span>
      {status === null ? (
        <AlertCircle className="text-yellow-500" aria-label="Not checked" />
      ) : status ? (
        <CheckCircle className="text-green-500" aria-label="Requirement met" />
      ) : (
        <XCircle className="text-red-500" aria-label="Requirement not met" />
      )}
    </div>
  )

  return (
    <div className="container mx-auto p-4">
      <div className="w-full max-w-md mx-auto bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="bg-gray-100 p-4">
          <h2 className="text-2xl font-bold text-gray-800">System Requirements</h2>
        </div>
        <div className="p-4">
          <RequirementItem title="Chrome Browser" status={isChrome} />
          <RequirementItem title="Microphone Access" status={hasMicrophone} />
          <RequirementItem title="Audio Output" status={hasAudio} />
          
          <div className="mt-4 space-y-2">
            <button
              onClick={checkMicrophone}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
            >
              Check Microphone
            </button>
            <button
              onClick={checkAudio}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
            >
              Check Audio
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

