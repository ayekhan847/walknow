import { useState, useEffect } from 'react';
import {Container, Row , Col, Card, Button, Navbar, Nav, Form } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Auth from './Auth';
import { Routes, Route, Link } from 'react-router-dom';

function App() {
const [weather, setWeather] = useState(null); //to store data from the API
const [error, setError] = useState('');
const [minTemp, setMinTemp] = useState(40); //the default walking preferences
const [maxTemp, setMaxTemp] = useState(75);
const [rainTolerance, setRainTolerance] = useState(20);
const [walkDuration, setWalkDuration] = useState(30);
const [user, setUser] = useState(null); //to store the current user
const [authLoading, setAuthLoading] = useState(true); //to track if the authentication state is still loading
  
useEffect(() => { //calling the API to get the weather data when the component mounts
    fetch('https://api.open-meteo.com/v1/forecast?latitude=47.674&longitude=-122.1215&current=temperature_2m,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,precipitation&temperature_unit=fahrenheit&timezone=auto')
      .then(response => {
        if (!response.ok) {
          throw new Error('Could not load weather');
        }
        return response.json(); //returns the repsonse to see if it was successful or not and then converts it to JSON
      })
      .then(data => {
        setWeather(data);
        console.log(data);
      })
      .catch(error => {
        setError(error.message);
      });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

      
    async function handleLogout() {
      try {
        await signOut(auth);
      } catch (error) {
        console.error('Logout failed:', error);
      }
    }

    // gets the walking times from preferences
    function getWalkingWindows() {
      if (!weather) {
        return [];
      }
      const windows = [];
      const hourly = weather.hourly;
      // calls the api for current time and date to compare with the forecast
      const currentTime = weather.current.time;
      const today = currentTime.split('T')[0];
      const hoursNeeded = Math.ceil(walkDuration / 60);

      //loops through the hourly forecast to find suitable walking times based on user preferences
      for (let i = 0; i < hourly.time.length - hoursNeeded; i++) {

        const time = hourly.time[i];

        if (time < currentTime || !time.startsWith(today)) {
          continue;
        }

        let suitable = true;

        //checks the hourly forecast for the next hoursNeeded hours to see if they meet the user preferences
        for (let j = 0; j < hoursNeeded; j++) {

          const temp = hourly.temperature_2m[i + j];
          const rain = hourly.precipitation_probability[i + j];

          //checks against the user preferences for temperature and rain tolerance
          if (
            temp < minTemp ||
            temp > maxTemp ||
            rain > rainTolerance
          ) {
            suitable = false;
            break;
          }
        }
        //if the time window is suitable, it adds it to the windows array
        if (suitable) {
          windows.push({
            time: time,
            temperature: hourly.temperature_2m[i],
            rain: hourly.precipitation_probability[i]
          });
        }
      }

      //gives 5 windows
      return windows.slice(0, 5);
    }

    //recalculates the walking windows whenever the weather or user preferences change
    const walkingWindows = getWalkingWindows();

// Converts forecast times into readable walking time ranges
function formatWalkingTime(time) {

    const start = new Date(time);
    const end = new Date(start.getTime() + walkDuration * 60000);
    const options = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    return `${start.toLocaleTimeString('en-US', options)} - ${end.toLocaleTimeString('en-US', options)}`;
  }

  return (
    <div className="walknow">
      {/* Navigation between the different pages */}
      <Navbar className="navigation">
        <Container>
          <Navbar.Brand as={Link} to="/">
            WalkNow
          </Navbar.Brand>

          <Nav>
            <Nav.Link as={Link} to="/">
              Home
            </Nav.Link>

            <Nav.Link as={Link} to="/preferences">
              Preferences
            </Nav.Link>

            {/* Show account and logout options for logged-in users */}
            {user ? (
              <>
                <Nav.Link as={Link} to="/account">
                  Account
                </Nav.Link>

                <Button
                  variant="outline-success"
                  onClick={handleLogout}
                >
                  Log out
                </Button>
              </>
            ) : (
              <Nav.Link as={Link} to="/account">
                Log in
              </Nav.Link>
            )}
          </Nav>
        </Container>
      </Navbar>

<Container className="main-content">

  <Routes>
    <Route path="/" element={
      <>
        <p className="intro">Ready to never miss another walk!</p>
        <h1>Rain or shine, we've got you covered.</h1>
        <p className="subtitle">
          Find the perfect time to take a walk today.
        </p>

        <Row className="g-4">
          <Col md={7}>
            <Card className="weather-card">
              <Card.Body>
                <p>Today's weather in Redmond, WA</p>
                        {error ? (
          <p>{error}</p>
        ) : weather ? (
          <>
            <h1 className="temperature">
              {Math.round(weather.current.temperature_2m)}°F
            </h1>

            <p>
              Precipitation: {weather.current.precipitation} mm
            </p>

            <p>
              Wind speed: {weather.current.wind_speed_10m} km/h
            </p>

            <small>Live weather from Open-Meteo</small>
          </>
        ) : (
          <p>Loading weather...</p>
        )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={5}>
            <Card className="goal-card">
              <Card.Body>
                <h4>Daily walking goal</h4>
                <h2>0 / 30 min</h2>
                <div className="goal-track"></div>
                <p>Start your day with a walk!</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <h3 className="section-heading">
          Your walking windows
        </h3>
        <p>Suggested times to enjoy the outdoors.</p>
        
        {minTemp > maxTemp ? (
          <p>Minimum temperature must be below or equal to maximum temperature.</p>
        ) : error ? (
          <p>Unable to load recommendations.</p>
        ) : !weather ? (
          <p>Loading walking recommendations...</p>
        ) : walkingWindows.length === 0 ? (
          <p>
            No suitable walking times found today.
            Try adjusting your preferences.
          </p>
        ) : (
          walkingWindows.map(window => (
            <Card className="window-card mb-3" key={window.time}>
              <Card.Body>
                <h5>{formatWalkingTime(window.time)}</h5>
                <p>
                  {Math.round(window.temperature)}°F · {window.rain}% chance of rain
                </p>
                <span className="good-weather">
                  Matches your preferences
                </span>
              </Card.Body>
            </Card>
          ))
        )}

           </>
          } />
          <Route path="/preferences" element={
        <section id="preferences" className="preferences-section">
          <h3>Make it YOUR walk!</h3>
          <p>Customize your ideal walking conditions.</p>

          <Form>
            <Form.Group className="mb-3"> 
              <Form.Label>Minimum temperature (°F)</Form.Label>
              <Form.Control
                type="number"
                value={minTemp}
                onChange={e => setMinTemp(Number(e.target.value))}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Maximum temperature (°F)</Form.Label>
              <Form.Control
                type="number"
                value={maxTemp}
                onChange={e => setMaxTemp(Number(e.target.value))}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Chance of rain</Form.Label>
              <Form.Select
                value={rainTolerance}
                onChange={e => setRainTolerance(Number(e.target.value))}
              >
                <option value={0}>No chance of rain</option>
                <option value={20}>Up to 20%</option>
                <option value={50}>Up to 50%</option>
                <option value={100}>Any chance of rain</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Walking duration</Form.Label>
              <Form.Select
                value={walkDuration}
                onChange={e => setWalkDuration(Number(e.target.value))}
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </section>
          } />
          <Route path="/account" element={
        <section id="account" className="account-section mt-4">

          {authLoading ? (
            <p>Checking login status...</p>
          ) : user ? (
            <Card>
              <Card.Body>
                <h4>Your account</h4>
                <p>Logged in as {user.email}</p>
              </Card.Body>
            </Card>
          ) : (
            <Auth />
          )}

        </section>
          } />
          </Routes>
      </Container>
    </div>
  );
}

export default App;