import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Modal, Badge } from 'react-bootstrap';
import axios from 'axios';

const MovieDetail = ({ user }) => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMovieDetails();
    fetchReviews();
  }, [id]);

  const fetchMoviesDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/movies/${id}`);
      setMovie(response.data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      setError('Failed to fetch movie details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reviews/movie/${id}`);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please login to submit a review');
      return;
    }

    setReviewLoading(true);
    setError('');

    try {
      if (editingReview) {
        await axios.put(`http://localhost:5000/api/reviews/${editingReview.id}`, {
          rating,
          review: reviewText
        });
      } else {
        await axios.post('http://localhost:5000/api/reviews', {
          movieId: id,
          movieTitle: movie.title,
          rating,
          review: reviewText,
          userId: user.id, // This will be the email address
          userName: user.name
        });
      }

      setShowReviewModal(false);
      setRating(5);
      setReviewText('');
      setEditingReview(null);
      fetchReviews();
    } catch (error) {
      setError('Failed to submit review');
      console.error('Error submitting review:', error);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setRating(review.rating);
    setReviewText(review.review);
    setShowReviewModal(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await axios.delete(`http://localhost:5000/api/reviews/${reviewId}`);
        fetchReviews();
      } catch (error) {
        setError('Failed to delete review');
        console.error('Error deleting review:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowReviewModal(false);
    setEditingReview(null);
    setRating(5);
    setReviewText('');
  };

  const userReview = reviews.find(review => review.userId === user?.id);

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-2">Loading movie details...</p>
      </Container>
    );
  }

  if (!movie) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <h4>Movie not found</h4>
          <p>The movie you're looking for doesn't exist or may have been removed.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      <Row>
        <Col md={4} className="mb-4">
          <Card className="shadow-sm">
            <Card.Img 
              variant="top" 
              src={
                movie.poster_path 
                  ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                  : 'https://via.placeholder.com/300x450/333333/FFFFFF?text=No+Image'
              }
              alt={movie.title}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x450/333333/FFFFFF?text=No+Image';
              }}
            />
          </Card>
        </Col>
        <Col md={8}>
          <div className="mb-4">
            <h1 className="mb-2">{movie.title}</h1>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {movie.genres?.map(genre => (
                <Badge key={genre.id} bg="secondary">{genre.name}</Badge>
              ))}
            </div>
            <p className="text-muted mb-3">
              {movie.release_date ? new Date(movie.release_date).getFullYear() : 'Unknown'} • 
              {movie.runtime ? ` ${movie.runtime} minutes` : ' Runtime not available'}
            </p>
            <div className="mb-3">
              <strong>Rating:</strong> 
              <span className="ms-2 star-rating">
                {'⭐'.repeat(Math.floor(movie.vote_average / 2))}
                {movie.vote_average ? ` (${movie.vote_average.toFixed(1)}/10)` : ' Not rated'}
              </span>
            </div>
            <p className="lead">{movie.overview || 'No description available.'}</p>
            
            {user && (
              <Button 
                variant="primary" 
                onClick={() => setShowReviewModal(true)}
                disabled={!!userReview && !editingReview}
              >
                {userReview ? 'Edit Your Review' : 'Write a Review'}
              </Button>
            )}
            {!user && (
              <Alert variant="info">
                Please log in to write a review for this movie.
              </Alert>
            )}
          </div>
        </Col>
      </Row>

      <Row className="mt-5">
        <Col>
          <h3 className="mb-4">
            Reviews 
            <Badge bg="primary" className="ms-2">{reviews.length}</Badge>
          </h3>
          {reviews.length === 0 ? (
            <Card>
              <Card.Body className="text-center py-5">
                <h5>No reviews yet</h5>
                <p className="text-muted">Be the first to review this movie!</p>
                {user && (
                  <Button variant="primary" onClick={() => setShowReviewModal(true)}>
                    Write First Review
                  </Button>
                )}
              </Card.Body>
            </Card>
          ) : (
            reviews.map(review => (
              <Card key={review.id} className="mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h6 className="mb-0">{review.userName}</h6>
                        <div className="star-rating">
                          {'⭐'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                        </div>
                      </div>
                      <p className="mb-2">{review.review}</p>
                      <small className="text-muted">
                        Reviewed on {new Date(review.createdAt).toLocaleDateString()}
                        {review.updatedAt !== review.createdAt && ' (edited)'}
                      </small>
                    </div>
                    {user && user.id === review.userId && (
                      <div className="ms-3">
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleEditReview(review)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteReview(review.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            ))
          )}
        </Col>
      </Row>

      {/* Review Modal */}
      <Modal show={showReviewModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingReview ? 'Edit Your Review' : `Review: ${movie.title}`}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitReview}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Rating</strong>
              </Form.Label>
              <div>
                {[1, 2, 3, 4, 5].map(star => (
                  <Button
                    key={star}
                    type="button"
                    variant={star <= rating ? 'warning' : 'outline-warning'}
                    onClick={() => setRating(star)}
                    className="me-1 mb-2"
                    style={{ width: '50px', height: '50px' }}
                  >
                    <span className="fs-5">{star} ⭐</span>
                  </Button>
                ))}
              </div>
              <Form.Text className="text-muted">
                Selected: {rating} out of 5 stars
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Review</strong>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your thoughts about this movie..."
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={handleCloseModal}
              disabled={reviewLoading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              disabled={reviewLoading || !reviewText.trim()}
            >
              {reviewLoading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  {editingReview ? 'Updating...' : 'Submitting...'}
                </>
              ) : (
                editingReview ? 'Update Review' : 'Submit Review'
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default MoviesDetail;