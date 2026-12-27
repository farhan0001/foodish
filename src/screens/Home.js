import React, { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Card from '../components/Card'
import Carousel from 'react-bootstrap/Carousel'

// Fixed slide height so photos of different sizes don't make the page jump.
const SLIDE_HEIGHT = "clamp(250px, 45vw, 500px)";

export default function Home() {

    const [search, setSearch] = useState('');
    const [foodItem, setFoodItem] = useState([])
    const [foodCat, setFoodCat] = useState([])

    const fetchedData = async () => {
        const response = await fetch("https://foodish-service.onrender.com/api/foodData", {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const json = await response.json()
        setFoodItem(json[0])
        setFoodCat(json[1])
    }

    useEffect(() => {
        fetchedData()
    }, [])

    // One slide per category, using the first menu item in it that has a
    // working image. Images that fail to load are skipped.
    const [brokenImages, setBrokenImages] = useState([])
    const slides = (foodCat || [])
        .map((cat) => (foodItem || []).find((item) =>
            item.CategoryName === cat.CategoryName && item.img && !brokenImages.includes(item.img)))
        .filter(Boolean)

    return (
        <div>
            <div><Navbar /></div>
            <div className="position-relative">
                {slides.length > 0 ? (
                    <Carousel key={slides.length} fade indicators={false} interval={3000} pause={false}>
                        {slides.map((item) => (
                            <Carousel.Item key={item._id}>
                                <img
                                    src={item.img}
                                    className="d-block w-100"
                                    style={{ height: SLIDE_HEIGHT, objectFit: "cover", filter: "brightness(30%)" }}
                                    alt={item.CategoryName}
                                    onError={() => setBrokenImages((prev) => [...prev, item.img])}
                                />
                            </Carousel.Item>
                        ))}
                    </Carousel>
                ) : (
                    // Placeholder while the menu loads (the API may be waking up).
                    <div className="bg-dark" style={{ height: SLIDE_HEIGHT }} />
                )}
                <div className="carousel-caption d-none d-md-block" style={{ zIndex: "2" }}>
                    <div className="d-flex justify-content-center" role="search">
                        <input className="form-control me-2" type="search" placeholder="Search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                </div>
            </div>
            <div className="container overflow-hidden">
                {
                    foodCat !== undefined ? foodCat.map((item) => {
                        return (
                            <div key={item._id} className='row mb-3'>
                                <div className="fs-3 m-3">{item.CategoryName}</div>
                                <hr />
                                {foodItem !== undefined ? (
                                    foodItem.filter((data) => (item.CategoryName === data.CategoryName) && (data.name.toLowerCase().includes(search.toLowerCase())))
                                        .map((filteredItems) => {
                                            return (
                                                <div key={filteredItems._id} className='col-12 col-md-6 col-lg-3'>
                                                    <Card foodItem={filteredItems} options={filteredItems.options[0]} />
                                                </div>
                                            )
                                        })
                                ) : (<div>Nothing to Display...</div>)}
                            </div>
                        )
                    }) : ""
                }
            </div>
            <div><Footer /></div>

        </div>
    )
}
