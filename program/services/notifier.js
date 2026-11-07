export async function carrier(event, data) {
    if(event.status === 'REQUIRES_CONFIRMATION' && data.confirmation) {
        return await data.confirmation === true;
    }

    return 'UNKNOWN_OR_NOT_IMPLEMENTED';
}