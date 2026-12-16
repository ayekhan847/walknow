import { useState, useEffect } from 'react';
import {Container, Row , Col, Card, Button, Navbar, Nav, Form } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { auth, db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ProgressBar } from 'react-bootstrap';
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
const [dailyGoal, setDailyGoal] = useState(30);
const [minutesWalked, setMinutesWalked] = useState(0);
const [dataLoading, setDataLoading] = useState(false);
const [saveMessage, setSaveMessage] = useState('');
const [saving, setSaving] = useState(false);
const todayDate = new Date().toLocaleDateString('en-CA');
  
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

  
  useEffect(() => {
    let cancelled = false;

    setMinTemp(40);
    setMaxTemp(75);
    setRainTolerance(20);
    setWalkDuration(30);
    setDailyGoal(30);
    setMinutesWalked(0);
    setSaveMessage('');

    if (!user) {
      setDataLoading(false);
      return;
    }

    setDataLoading(true);

    async function loadUserData() {
      try {

        //matches it to the user id in the firestore database to get the saved preferences and progress
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);

        if (cancelled) return;

        //updates the react state
        if (snapshot.exists()) {
          const data = snapshot.data();

          setMinTemp(data.minTemp ?? 40);
          setMaxTemp(data.maxTemp ?? 75);
          setRainTolerance(data.rainTolerance ?? 20);
          setWalkDuration(data.walkDuration ?? 30);
          setDailyGoal(data.dailyGoal ?? 30);

          //walking progress from today
          setMinutesWalked(
            data.goalDate === todayDate
              ? data.minutesWalked ?? 0
              : 0
          );
        }

      } catch (error) {
        if (!cancelled) {
          setSaveMessage('Unable to load saved data.');
          console.error(error);
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    }

    loadUserData();

    return () => {
      cancelled = true;
    };

  }, [user, todayDate]);
      

  async function saveUserData(updatedMinutes = minutesWalked) {

    if (!user) {
      setSaveMessage('Please log in to save your progress.');
      return;
    }

    //user prefernces
    if (minTemp > maxTemp) {
      setSaveMessage('Please enter a valid temperature range.');
      return;
    }

    setSaving(true);

    try {

      //data using firebase id
      await setDoc(doc(db, 'users', user.uid), {
        minTemp: minTemp,
        maxTemp: maxTemp,
        rainTolerance: rainTolerance,
        walkDuration: walkDuration,
        dailyGoal: dailyGoal,
        minutesWalked: updatedMinutes,
        goalDate: todayDate
      }, { merge: true });

      setSaveMessage('Your data has been saved!');

    } catch (error) {
      setSaveMessage('Unable to save your data. Please try again.');
      console.error(error);
    } finally {
      setSaving(false);
    }
  }

  // Adds a completed walk to the user's daily progress
  async function logWalk() {
    const updatedMinutes = minutesWalked + walkDuration;

    setMinutesWalked(updatedMinutes);

    // Saves progress permanently if the user is logged in
    if (user) {
      await saveUserData(updatedMinutes);
    }
  }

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
              <h2>{minutesWalked} / {dailyGoal} min</h2>
              <ProgressBar
                variant="success"
                now={Math.min((minutesWalked / dailyGoal) * 100, 100)}
                className="mb-3"
              />

              <p>
                {minutesWalked >= dailyGoal
                  ? 'Congratulations! You reached your daily goal!'
                  : 'Keep moving towards your daily goal!'}
              </p>
              <Button
                variant="success"
                onClick={logWalk}
                disabled={authLoading || dataLoading || saving}
              >
                Log {walkDuration} min walk
              </Button>

              <p className="mt-2">
                <Link to="/preferences">Edit daily goal</Link>
              </p>

              {saveMessage && <small>{saveMessage}</small>}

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

          <Form onSubmit={e => e.preventDefault()}>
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
  
            <Form.Group className="mb-3">
              <Form.Label>Daily walking goal</Form.Label>
              <Form.Select
                value={dailyGoal}
                onChange={e => setDailyGoal(Number(e.target.value))}
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
              </Form.Select>
            </Form.Group>

            <Button
              variant="success"
              type="button"
              disabled={authLoading || dataLoading || saving}
              onClick={() => saveUserData()}
            >
              {saving ? 'Saving...' : 'Save preferences'}
            </Button>

            {!user && (
              <p className="mt-2">
                <Link to="/account">Log in</Link> to save your preferences permanently.
              </p>
            )}

            {saveMessage && <p className="mt-3">{saveMessage}</p>}
            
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