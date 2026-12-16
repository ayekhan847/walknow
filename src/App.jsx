import { useState, useEffect } from 'react';
import {Container, Row , Col, Card, Button, Navbar, Nav, Form } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
const [weather, setWeather] = useState(null); //to store data from the API
const [error, setError] = useState('');
const [minTemp, setMinTemp] = useState(40); //the default walking preferences
const [maxTemp, setMaxTemp] = useState(75);
const [rainTolerance, setRainTolerance] = useState(20);
const [walkDuration, setWalkDuration] = useState(30);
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
  return (
    <div className="walknow">
      <Navbar className="navigation">
        <Container>
          <Navbar.Brand>WalkNow</Navbar.Brand>
          <Nav>
            <Nav.Link href="#home">Home</Nav.Link>
            <Nav.Link href="#preferences">Preferences</Nav.Link>
          </Nav>
        </Container>
      </Navbar>

<Container className="main-content" id="home">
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

        <Card className="window-card">
          <Card.Body>
            <h5>10:30 AM - 12:30 AM</h5>
            <p>48°F · No rain</p>
            <span className="good-weather">Great time to walk</span>
          </Card.Body>
        </Card>

        <Card className="window-card">
          <Card.Body>
            <h5>2:00 PM - 3:00 PM</h5>
            <p>51°F · Light rain</p>
          </Card.Body>
        </Card>

        <small>Example walking windows — live forecast coming soon.</small>
        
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
      </Container>
    </div>
  );
}

export default App;