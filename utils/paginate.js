const paginate = async (model, query = {}, reqQuery = {}, options = {}) => {
    try {
        let {
            page = 1,
            limit = 3,
            sort = '-createdAt'
        } = reqQuery;

        const paginateOptions = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort,
            ...options
        };

        const result = await model.paginate(query, paginateOptions);

        return {
            data: result.docs,
            totalDocs: result.totalDocs,
            limit: result.limit,
            totalPages: result.totalPages,
            currentPage: result.page,
            pagingCounter: result.pagingCounter,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevPage: result.prevPage,
            nextPage: result.nextPage
        };

    } catch (error) {
        console.error('Pagination Error:', error);
        throw error; // optional but recommended
    }
};

module.exports = paginate;