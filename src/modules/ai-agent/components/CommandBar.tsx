```typescript
import React, { useState, useRef, useEffect } from 'react';
import { styled, alpha } from '@mui/material/styles';
import { InputBase, IconButton, Paper, Popper, ClickAwayListener, Grow, MenuItem, MenuList } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/material';

// Styled components
const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(1),
    width: 'auto',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    width: '100%',
    [theme.breakpoints.up('sm')]: {
      width: '12ch',
      '&:focus': {
        width: '20ch',
      },
    },
  },
}));

interface CommandBarProps {
  onCommand: (command: string) => void;
  commands?: string[]; // Optional: List of available commands for autocompletion
}


const CommandBar: React.FC<CommandBarProps> = ({ onCommand, commands = [] }) => {
  const [inputValue, setInputValue] = useState('');
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));


  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
    // Open the autocomplete if there's input
    if (event.target.value.length > 0) {
        setOpen(true);
    } else {
        setOpen(false);
    }
  };


  const handleExecuteCommand = (command: string) => {
    onCommand(command);
    setInputValue('');
    setOpen(false);
  };


  const handleClose = (event: Event | React.SyntheticEvent<Event, Event> | undefined) => {
    if (anchorRef.current && anchorRef.current.contains(event?.target as HTMLElement)) {
      return;
    }
    setOpen(false);
  };

  const handleToggle = () => {
      setOpen((prevOpen) => !prevOpen);
  };

    // return focus to the input when it's closed
    const prevOpen = useRef(open);
    useEffect(() => {
        if (prevOpen.current === true && open === false) {
          //  inputRef.current!.focus();  // Assuming you have a ref for your input
        }

        prevOpen.current = open;
    }, [open]);


  const commandMatches = commands.filter(command =>
      command.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <Search ref={anchorRef} sx={{ width: isMobile ? '100%' : 'auto'  }}>
      <SearchIconWrapper>
        <SearchIcon />
      </SearchIconWrapper>
      <StyledInputBase
        placeholder="Enter command…"
        inputProps={{ 'aria-label': 'enter command' }}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleToggle}
        onBlur={() => { /* handle blur if needed -  e.g. close dropdown */ }}
      />
      <Popper
        open={open}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        transition
        style={{ zIndex: 1000 }}  // Ensure it's above other content
      >
        {({ TransitionProps }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin: '0 0 0',
            }}
          >
            <Paper sx={{ width: '100%' }}>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList
                  autoFocus={false}
                  id="menu-list-grow"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && commandMatches.length > 0) {
                        handleExecuteCommand(commandMatches[0]);
                    }
                  }}
                >
                  {commandMatches.map((command, index) => (
                    <MenuItem
                      key={command}
                      onClick={() => handleExecuteCommand(command)}
                    >
                      {command}
                    </MenuItem>
                  ))}
                    {/* Show "No matches" if no commands match */}
                  {commandMatches.length === 0 && inputValue.length > 0 && (
                      <MenuItem disabled>No matches found.</MenuItem>
                  )}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </Search>
  );
};

export default CommandBar;
```