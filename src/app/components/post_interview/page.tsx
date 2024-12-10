
export default function PostInterview() {
    return (
        <main className="flex flex-grow  h-full flex-col justify-center items-center  p-4">
            <div className=" w-[100%] lg:w-[60%] h-full p-4 bg-white rounded-lg shadow-lg  flex flex-col justify-between items-center">
                {/* <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full"> */}
                <div className="w-[60%] flex flex-col justify-center items-center h-full">
                <h1 className="text-2xl font-bold text-center mb-4">Thank You!</h1>
                <p className="text-center font-semibold text-gray-600 mb-6">
                    Your assessment has been successfully completed. We appreciate your time and effort.
                </p>
                {/* <div className="flex justify-center">
                    <a
                        href="/"
                        className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
                    >
                        Return to Home
                    </a>
                </div> */}
                
                </div>
            </div>
        </main>
    )
}