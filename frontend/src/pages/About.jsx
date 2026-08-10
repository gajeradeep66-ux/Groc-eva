import React from 'react'

const About = () => {
    return (
        <div className="max-w-225 mx-auto p-10 bg-[#18181b] rounded-2xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.5)] text-center">
            <div className="w-44 h-44 rounded-full bg-sky-950/60 border-4 border-sky-400 mb-5 shadow-[0_4px_20px_rgba(56,189,248,0.4)] mx-auto flex items-center justify-center text-sky-400">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
            </div>
            <h2 className="text-[2.5rem] font-bold mb-2.5 text-white">About Me</h2>
            <h3 className="text-[1.5rem] text-sky-400 mb-4">Gajera Deep (@thegajeradeep)</h3>
            <p className="text-zinc-400 text-[1.2rem] leading-[1.8] max-w-150 mx-auto mb-8">
                <strong>Join the community and grow together!</strong> Welcome to my platform where we build, deploy, and scale highly engineered systems.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 mt-5">
                <div className="inline-block m-2.5 py-2.5 px-5 bg-[#27272a] text-white rounded-lg border border-white/10">
                    <strong>Production:</strong> Groc-eva
                </div>
                <div className="inline-block m-2.5 py-2.5 px-5 bg-[#27272a] text-white rounded-lg border border-white/10">
                    <strong>Email:</strong> techcoder056@gmail.com
                </div>
                <div className="inline-block m-2.5 py-2.5 px-5 bg-[#27272a] text-white rounded-lg border border-white/10">
                    <strong>Address:</strong> Bhavnagar
                </div>
            </div>
        </div>
    )
}

export default About
