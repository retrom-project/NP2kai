/* Retrom Web idle-boundary helper for async HDD range/CoW reads and writes. */
Module['_retromIdleWaiters'] = [];
Module['retromWhenIdle'] = function() {
    if (typeof Module['_retrom_is_idle'] === 'function' && Module['_retrom_is_idle']() === 1) {
        return Promise.resolve();
    }
    return new Promise(function(resolve) {
        Module['_retromIdleWaiters'].push(resolve);
    });
};
