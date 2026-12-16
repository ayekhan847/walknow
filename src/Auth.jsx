import { useState } from 'react';
import { Form, Button, Card } from 'react-bootstrap';
import {createUserWithEmailAndPassword,signInWithEmailAndPassword} from 'firebase/auth';
import { auth } from './firebase';

function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  async function handleAuth(e) {
    e.preventDefault();
    setError('');

    try {

      if (isSignup) {
        await createUserWithEmailAndPassword(
          auth, email, password
        );
      } else {
        await signInWithEmailAndPassword(
          auth, email, password
        );
      }

    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <Card className="auth-card">
      <Card.Body>

        <h3>{isSignup ? 'Create an account' : 'Log in'}</h3>
        <p>Save your walking preferences and progress.</p>

        <Form onSubmit={handleAuth}>

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </Form.Group>

          {error && <p className="text-danger">{error}</p>}
          <Button variant="success" type="submit">
            {isSignup ? 'Sign up' : 'Log in'}
          </Button>

        </Form>

        <p className="mt-3">
          {isSignup
            ? 'Already have an account?'
            : "Don't have an account?"}

          <Button
            variant="link"
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
            }}
          >
            {isSignup ? 'Log in' : 'Sign up'}
          </Button>
        </p>

      </Card.Body>
    </Card>
  );
}

export default Auth;
