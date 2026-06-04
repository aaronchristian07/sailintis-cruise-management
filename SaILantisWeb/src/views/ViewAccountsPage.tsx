import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { UserResponseDTO } from '../dto/ResponseDto';
import { AppPage, usePermission } from '../misc/PermissionGuard';
import { Edit2, Trash2 } from 'react-feather';

const ViewAccountsPage = () => {
    const [users, setUsers] = useState<UserResponseDTO[]>([]);
    const [activeTab, setActiveTab] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const {setCurrentPage} = usePermission();
        
    useEffect(() => {
        setCurrentPage(AppPage.ViewAccounts)
    }, []);

    useEffect(() => {
        invoke<UserResponseDTO[]>('get_all_users')
        .then((data) => {
            console.log("users:");
            console.log(data);
            setUsers(data);
            setLoading(false);
        })
        .catch((err) => {
            console.error(err);
            setError('Failed to load accounts.');
            setLoading(false);
        });
    }, []);

    const passengers = users.filter((user) => user.passenger !== null);
    const crew = users.filter((user) => user.crew !== null);

    const handleEdit = async (user: UserResponseDTO) => {
        try {
            const response = await invoke<UserResponseDTO>('update_passenger', {
                id: user.id,
                displayName: user.displayName,
            });
            alert(`User updated successfully: ${response}`);
        } catch (error) {
            alert(`Failed to update passenger: ${error}`);
        }
    };

    const handleDelete = async (userId: string) => {
        try {
            const response = await invoke<string>('delete_user', { userId });
            alert(`deleted user successfully: ${response}`);
        } catch (error) {
            console.error(`Failed to delete user: ${error}`);
        }
    };

    if (loading) return <div className="p-6">Loading accounts...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    const accountItem = (user: UserResponseDTO) => (
        <div 
            key={user.id} 
            className="w-full mx-auto py-4 border-t border-b border-gray-300 flex justify-between items-center"
        >
            <div>
                <h3 className="font-medium text-gray-900">{user.displayName}</h3>
                <p className="text-sm text-gray-500">
                    {user.passenger
                    ? `${user.passenger.email} - Passenger`
                    : `${user.crew?.crewUsername} - Crew (${user.roleName})`}
                </p>
            </div>
            
            <div className="flex items-center gap-4">
                {user.passenger?.isVip && (
                    <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded">VIP</span>
                )}
                <span className={`w-2.5 h-2.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                
                {/* Action Buttons Group */}
                <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                    <button
                    onClick={() => handleEdit(user)}
                    className="p-1 text-gray-500 hover:text-blue-600 rounded transition-colors"
                    aria-label="Edit User"
                    >
                    <Edit2 size={18} />
                    </button>
                    <button
                    onClick={() => handleDelete(user.id)}
                    className="p-1 text-gray-500 hover:text-red-600 rounded transition-colors"
                    aria-label="Delete User"
                    >
                    <Trash2 size={18} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-black mb-6">Accounts List</h1>

            <div className="flex border-b border-gray-200 mb-6">
                <button
                    onClick={() => setActiveTab(0)}
                    className={`py-2 px-4 font-medium transition-colors ${
                        activeTab === 0 ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    All
                </button>
                <button
                    onClick={() => setActiveTab(1)}
                    className={`py-2 px-4 font-medium transition-colors ${
                        activeTab === 1 ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Crew
                </button>
                <button
                    onClick={() => setActiveTab(2)}
                    className={`py-2 px-4 font-medium transition-colors ${
                        activeTab === 2 ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Passengers
                </button>
            </div>

            <div className="flex flex-col">
                {activeTab === 0 && (
                <>
                    {passengers.map(accountItem)}
                    {crew.map(accountItem)}
                    {users.length === 0 && <p className="text-center text-gray-500">No accounts found.</p>}
                </>
                )}

                {activeTab === 1 && (
                <>
                    {crew.map(accountItem)}
                    {crew.length === 0 && <p className="text-center text-gray-500">No crew members found.</p>}
                </>
                )}

                {activeTab === 2 && (
                <>
                    {passengers.map(accountItem)}
                    {passengers.length === 0 && <p className="text-center text-gray-500">No passengers found.</p>}
                </>
                )}
            </div>
        </div>
    );
}

export default ViewAccountsPage;