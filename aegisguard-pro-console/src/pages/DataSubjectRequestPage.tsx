<React.Fragment>
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <h2 className="text-3xl font-bold text-white tracking-wider mb-4 sm:mb-0">Data Subject Request Management</h2>
            <button onClick={() => { }} className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium transition-colors duration-200">
                AI Assistant
            </button>
        </div>
        <nav className="flex space-x-1 sm:space-x-2 border-b border-gray-700 text-sm overflow-x-auto pb-2 -mb-2">
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium bg-gray-700 text-white border-b-2 border-cyan-500`}
            >
                All Requests
            </button>
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium text-gray-400 hover:text-white hover:bg-gray-700`}
            >
                Policies
            </button>
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium text-gray-400 hover:text-white hover:bg-gray-700`}
            >
                Audit Logs
            </button>
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium text-gray-400 hover:text-white hover:bg-gray-700`}
            >
                Reports
            </button>
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium text-gray-400 hover:text-white hover:bg-gray-700`}
            >
                Data Categories
            </button>
            <button
                onClick={() => { }}
                className={`px-4 py-2 rounded-t-lg font-medium text-gray-400 hover:text-white hover:bg-gray-700`}
            >
                Third Parties
            </button>
        </nav>

        <div className="pt-4">
            <DataSubjectRequestsManagement />
        </div>
    </div>
</React.Fragment>