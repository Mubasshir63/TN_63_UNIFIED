export const getPaginatedResponse = <T>(
    data: T[],
    total: number,
    page: number,
    limit: number
) => {
    const totalPages = Math.ceil(total / limit);
    return {
        data,
        pagination: {
            total_records: total,
            current_page: page,
            total_pages: totalPages,
            next_page: page < totalPages ? page + 1 : null,
            previous_page: page > 1 ? page - 1 : null,
        },
    };
};
