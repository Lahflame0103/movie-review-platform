import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const MovieSearch = () => {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchMovies = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`http://localhost:5000/api/movies/search?query=${query}`);
      setMovies(response.data.results);
    } catch (error) {
      setError('Failed to search movies');
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h1 className="text-center">Search Movies</h1>
          <Form onSubmit={searchMovies}>
            <Row>
              <Col md={8}>
                <Form.Control
                  type="text"
                  placeholder="Search for movies..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  size="lg"
                />
              </Col>
              <Col md={4}>
                <Button 
                  type="submit" 
                  variant="primary" 
                  size="lg" 
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? <Spinner animation="border" size="sm" /> : 'Search'}
                </Button>
              </Col>
            </Row>
          </Form>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        {movies.map(movie => (
          <Col key={movie.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
            <Card className="h-100 shadow-sm">
              <Card.Img 
                variant="top" 
                src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/placeholder-movie.jpg'}
                alt={movie.title}
                style={{ height: '300px', objectFit: 'cover' }}
              />
              <Card.Body className="d-flex flex-column">
                <Card.Title className="fs-6">{movie.title}</Card.Title>
                <Card.Text className="text-muted small">
                  {new Date(movie.release_date).getFullYear()}
                </Card.Text>
                <div className="mt-auto">
                  <Button 
                    as={Link} 
                    to={`/movie/${movie.id}`}
                    variant="primary" 
                    size="sm" 
                    className="w-100"
                  >
                    View Details
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {movies.length === 0 && !loading && query && (
        <Row>
          <Col className="text-center">
            <p>No movies found. Try a different search term.</p>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default MovieSearch;