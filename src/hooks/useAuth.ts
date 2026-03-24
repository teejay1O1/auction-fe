import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { login, register, logout, clearError } from '../store/authSlice';

export const useAuth = () => {
    const dispatch = useDispatch<AppDispatch>();
    const authState = useSelector((state: RootState) => state.auth);

    return {
        ...authState,
        isAuthenticated: !!authState.token,
        login: (params: any) => dispatch(login(params)),
        register: (params: any) => dispatch(register(params)),
        logout: () => dispatch(logout()),
        clearError: () => dispatch(clearError()),
    };
};
