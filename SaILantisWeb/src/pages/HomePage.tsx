import { useNavigate } from "react-router";

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div>
            <p>Home Page</p>
            <a
                onClick={() => { navigate("/login") }}
            >Sign out</a>
        </div>
    )
}

export default HomePage;