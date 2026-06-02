import { useSession } from "../misc/SessionContext";

export const ProfilePage = () => {
    const { user } = useSession();

    const isVip = user?.passenger?.isVip;

    // const confirm = () => {
    //     if (user?.passenger) {
    //         alert(`${user.displayName}, ${user.passenger.email}, ${user.passenger.isVip}`)
    //     }
    // }

    return (
        <div
            className={`flex flex-col items-center justify-center p-6 text-white rounded-xl max-w-md mx-auto w-3/4 relative shadow-2xl transition-all duration-300 ${
                isVip 
                    ? "bg-gradient-to-br from-amber-500 via-yellow-600 to-amber-700 border-2 border-amber-300" 
                    : "bg-slate-800"
            }`}
        >
            {/* <button onClick={confirm}>Confirm</button> */}
            {isVip && (
                <div className="absolute top-[1rem] right-[1rem] text-white font-extrabold text-m uppercase">
                    VIP
                </div>
            )}

            {user && (
                <div className="w-full flex flex-col items-center">
                    <div className={`w-32 h-32 rounded-full overflow-hidden border-4 shadow-md mb-4 flex items-center justify-center ${
                        isVip ? "border-amber-300 bg-amber-900" : "border-indigo-500 bg-slate-700"
                    }`}>
                        {user.profilePicture ? (
                            <img 
                                src={user.profilePicture}
                                className="w-full h-full object-cover"
                                alt="Profile"
                            />
                        ) : (
                            <span className={`text-3xl font-semibold uppercase ${isVip ? "text-amber-200" : "text-slate-300"}`}>
                                {user.displayName?.charAt(0)}
                            </span>
                        )}
                    </div>

                    <h2 className="text-xl font-bold text-slate-100 tracking-wide mb-6 text-center">
                        {user.displayName}
                    </h2>

                    <div className={`grid grid-cols-2 gap-4 w-full pt-4 border-t text-sm ${isVip ? "border-amber-500/50" : "border-slate-700"}`}>
                        
                        <div className="flex flex-col p-[0.5rem]">
                            <span className={`text-xs font-semibold uppercase tracking-wider mb-1 ${isVip ? "text-amber-200" : "text-slate-400"}`}>
                                {user.userType === 'passenger' ? 'Email Address' : 'Crew Username'}
                            </span>
                            <span className="font-medium text-white truncate">
                                {user.userType === 'passenger' 
                                    ? user.passenger?.email || 'N/A' 
                                    : user.crew?.crewUsername || 'N/A'
                                }
                            </span>
                        </div>

                        <div className="flex flex-col p-[0.5rem]">
                            <span className={`text-xs font-semibold uppercase tracking-wider mb-1 ${isVip ? "text-amber-200" : "text-slate-400"}`}>
                                Assigned Role
                            </span>
                            <span className={`font-medium truncate ${isVip ? "text-yellow-200 font-bold" : "text-green-300"}`}>
                                {user.roleName}
                            </span>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;