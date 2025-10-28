import { useState } from 'react';

const Search = ({ onSearchChange }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        onSearchChange(value);
    };

    return (
        <header>
            <div className="header-content">
                <h1 className="header__title">Find Your Dream Property</h1>
                <input
                    type="text"
                    className="header__search"
                    placeholder="Search by location, property type, or features..."
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>
        </header>
    );
};

export default Search;