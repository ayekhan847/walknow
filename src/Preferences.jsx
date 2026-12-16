
import { Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Preferences({
  minTemp,
  setMinTemp,
  maxTemp,
  setMaxTemp,
  rainTolerance,
  setRainTolerance,
  walkDuration,
  setWalkDuration,
  dailyGoal,
  setDailyGoal,
  authLoading,
  dataLoading,
  saving,
  saveUserData,
  user,
  saveMessage
}) {

  return (
    <section id="preferences" className="preferences-section">
      <h3>Make it YOUR walk!</h3>
      <p>Customize your ideal walking conditions.</p>

      {/* allows the user to change their walking preferences */}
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

        {/* saves the user's preferences to firebase */}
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
  );
}

export default Preferences;
