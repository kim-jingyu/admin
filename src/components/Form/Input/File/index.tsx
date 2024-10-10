import React from "react";

const FileInput = ({ onFilesSelected }) => {
    return (
        <input className="block w-full rounded-md border-0 p-2 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 min-w-fit file:cursor-pointer cursor-pointer file:border-0 file:px-4 file:mr-4 file:bg-gray-150 file:hover:bg-gray-200 file:text-gray-700 file:rounded-md file:text-none"
            id="file_input"
            type="file"
            onChange={(e) => {
                onFilesSelected(e.target.files);
            }}
            multiple
        />
    )
}

export default FileInput;