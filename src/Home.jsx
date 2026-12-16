
import { Row, Col, Card } from 'react-bootstrap';
import DailyGoal from './DailyGoal';
import WalkReminder from './WalkReminder';
import LocationMap from './LocationMap';

function Home({
  weather,
  error,
  minutesWalked,
  dailyGoal,
  walkDuration,
  logWalk,
  undoWalk,
  lastWalk,
  authLoading,
  dataLoading,
  saving,
  saveMessage,
  minTemp,
  maxTemp,
  walkingWindows,
  formatWalkingTime
}) {

  return (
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

              {/* displays the weather data from the api */}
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
          <DailyGoal
            minutesWalked={minutesWalked}
            dailyGoal={dailyGoal}
            walkDuration={walkDuration}
            logWalk={logWalk}
            undoWalk={undoWalk}
            lastWalk={lastWalk}
            busy={authLoading || dataLoading || saving}
            saveMessage={saveMessage}
          />
        </Col>
      </Row>

      <h3 className="section-heading">
        Your walking windows
      </h3>
      <p>Suggested times to enjoy the outdoors.</p>

      {/* displays walking times based on the user's preferences */}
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

      <WalkReminder
        walkingWindows={walkingWindows}
        formatWalkingTime={formatWalkingTime}
      />

      <LocationMap />

    </>
  );
}

export default Home;
