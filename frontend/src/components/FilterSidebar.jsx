function FilterSidebar({
    category,
    setCategory,
    maxPrice,
    setMaxPrice,
    minRating,
    setMinRating
}) {

    return (
        <aside className="filter-sidebar">

            <h2>Filters</h2>

            {/* CATEGORY */}

            <div className="filter-section">

                <h3>Category</h3>

                <label>
                    <input
                        type="radio"
                        name="category"
                        value="All"
                        checked={category === "All"}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    />

                    All
                </label>

                <label>
                    <input
                        type="radio"
                        name="category"
                        value="Men"
                        checked={category === "Men"}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    />

                    Men
                </label>

                <label>
                    <input
                        type="radio"
                        name="category"
                        value="Women"
                        checked={category === "Women"}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    />

                    Women
                </label>

                <label>
                    <input
                        type="radio"
                        name="category"
                        value="Footwear"
                        checked={category === "Footwear"}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    />

                    Footwear
                </label>

                <label>
                    <input
                        type="radio"
                        name="category"
                        value="Accessories"
                        checked={category === "Accessories"}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    />

                    Accessories
                </label>

            </div>

            {/* PRICE */}

            <div className="filter-section">

                <h3>Maximum Price</h3>

                <input
                    type="range"
                    min="0"
                    max="3000"
                    value={maxPrice}
                    onChange={(e) =>
                        setMaxPrice(Number(e.target.value))
                    }
                />

                <p>₹{maxPrice}</p>

            </div>

            {/* RATING */}

            <div className="filter-section">

                <h3>Minimum Rating</h3>

                <select
                    value={minRating}
                    onChange={(e) =>
                        setMinRating(Number(e.target.value))
                    }
                >

                    <option value="0">
                        All Ratings
                    </option>

                    <option value="3">
                        ⭐ 3+
                    </option>

                    <option value="4">
                        ⭐ 4+
                    </option>

                    <option value="4.5">
                        ⭐ 4.5+
                    </option>

                </select>

            </div>

        </aside>
    );
}

export default FilterSidebar;