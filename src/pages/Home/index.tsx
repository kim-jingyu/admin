import logo from 'assets/logo/logo-no-background.png';
import React, {useEffect} from 'react';
import authClient from "../../apis/auth";

const Home = () => {

    useEffect(() => {
        getDashboard();
    })

    const getDashboard = async () => {
        const response = await authClient.get('/dashboard');
        console.log(response);
    }

    return (
        <div className="mx-auto max-w-screen-lg">
            <img className="w-auto p-20 mt-5" src={logo} alt="Logo" style={{ margin: "0 auto" }}></img>
        </div>
    );
}

export default Home;
